import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { apiClient, buildApiUrl } from "../lib/api/client";
import { ApiError } from "../lib/api/error";
import { sessionStore } from "../lib/api/session";
import { createQueryClient } from "../lib/query/client";
import { queryKeys } from "../lib/query/keys";
import { subscribeSessionCache } from "../lib/query/session";
import { authService } from "../services/auth.service";
import { datasetService } from "../services/dataset.service";
import { houseService } from "../services/house.service";
import { publicService } from "../services/public.service";
import { userService } from "../services/user.service";

const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
const clients: ReturnType<typeof createQueryClient>[] = [];
const cleanup: (() => void)[] = [];

beforeEach(() => {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  } });
  sessionStore.clear();
});

afterEach(() => {
  cleanup.splice(0).forEach(unsubscribe => unsubscribe());
  clients.splice(0).forEach(client => client.clear());
  sessionStore.clear();
  mock.restore();
  if (windowDescriptor) Object.defineProperty(globalThis, "window", windowDescriptor);
  else Reflect.deleteProperty(globalThis, "window");
});

const success = (data: unknown, meta?: unknown) => Response.json({ success: true, message: "Berhasil.", data, ...(meta ? { meta } : {}) });
const failure = (status: number) => Response.json({ success: false, message: "Permintaan ditolak.", error: { code: "REJECTED" } }, { status });
const fetchImplementation = (handler: () => Promise<Response>): typeof fetch => Object.assign(handler, { preconnect: globalThis.fetch.preconnect });

describe("API client", () => {
  test("unduhan XLSX memakai token dan menolak respons HTML", async () => {
    sessionStore.setToken("download-session");
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(new Response("xlsx-test", { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } }));
    expect(await (await datasetService.template()).text()).toBe("xlsx-test");
    expect(new Headers(fetchSpy.mock.calls[0][1]?.headers).get("Authorization")).toBe("Bearer download-session");
    fetchSpy.mockResolvedValue(new Response("<html>error</html>", { headers: { "Content-Type": "text/html" } }));
    await expect(datasetService.export(1)).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("401 unduhan lama tidak menghapus sesi yang lebih baru", async () => {
    sessionStore.setToken("old-download-session");
    let resolveResponse!: (response: Response) => void;
    spyOn(globalThis, "fetch").mockImplementation(fetchImplementation(() => new Promise(resolve => { resolveResponse = resolve; })));
    const download = datasetService.template();
    sessionStore.setToken("new-download-session");
    resolveResponse(failure(401));
    await expect(download).rejects.toMatchObject({ status: 401 });
    expect(sessionStore.getSnapshot().token).toBe("new-download-session");
  });

  test("query string mengodekan filter dan mempertahankan nilai nol/false", () => {
    const url = buildApiUrl("/houses", { desa: "Desa & Satu", page: 2, kosong: "", missing: undefined, nullable: null, total: 0, contoh: false });
    const parsed = new URL(url, "https://example.test");
    expect(parsed.pathname).toBe("/api/v1/houses");
    expect(parsed.searchParams.get("desa")).toBe("Desa & Satu");
    expect(parsed.searchParams.get("page")).toBe("2");
    expect(parsed.searchParams.get("total")).toBe("0");
    expect(parsed.searchParams.get("contoh")).toBe("false");
    expect([...parsed.searchParams.keys()]).toHaveLength(4);
  });

  test("menolak URL di luar API sebelum memanggil jaringan", async () => {
    const fetchSpy = spyOn(globalThis, "fetch");
    await expect(apiClient.request("https://example.test/data")).rejects.toBeInstanceOf(TypeError);
    await expect(apiClient.request("//example.test/data")).rejects.toBeInstanceOf(TypeError);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("request privat mengirim Bearer terbaru dan JSON", async () => {
    sessionStore.setToken("session-test");
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(success({ id: 7 }));
    const input = { kategori_koreksi: "sedang" as const, catatan: "Verifikasi lapangan." };
    const response = await houseService.correct(7, input);
    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe("/api/v1/houses/7/correction");
    expect(options?.method).toBe("PUT");
    expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer session-test");
    expect(new Headers(options?.headers).get("Content-Type")).toBe("application/json");
    expect(options?.cache).toBe("no-store");
    expect(JSON.parse(options?.body as string)).toEqual(input);
    expect(response.data.id).toBe(7);
  });

  test("login dan endpoint publik tidak mengirim token sesi", async () => {
    sessionStore.setToken("private-session");
    const fetchSpy = spyOn(globalThis, "fetch").mockImplementation(fetchImplementation(async () => success({})));
    await authService.login({ email: "user@example.test", password: "test-password" });
    await publicService.summary({ tahun: 2026 });
    await publicService.districts();
    await publicService.programInfo();
    for (const [, options] of fetchSpy.mock.calls) expect(new Headers(options?.headers).has("Authorization")).toBe(false);
    expect(sessionStore.getSnapshot().token).toBe("private-session");
  });

  test("upload memakai FormData dengan boundary dari browser", async () => {
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(success({ id: 5 }));
    await datasetService.upload({ file: new File(["excel-test"], "data.xlsx"), nama: "Survei", tahun: 2026, kecamatan: "Ciawigebang", desa: "Ciawilor", is_dummy: true });
    const [url, options] = fetchSpy.mock.calls[0];
    const form = options?.body as FormData;
    expect(url).toBe("/api/v1/datasets");
    expect(options?.method).toBe("POST");
    expect(new Headers(options?.headers).has("Content-Type")).toBe(false);
    expect(form.get("tahun")).toBe("2026");
    expect(form.get("is_dummy")).toBe("true");
    expect(form.get("desa")).toBe("Ciawilor");
    expect((form.get("file") as File).name).toBe("data.xlsx");
  });

  test("logout dan nonaktif akun menerima 204 tanpa parsing JSON", async () => {
    const fetchSpy = spyOn(globalThis, "fetch").mockImplementation(fetchImplementation(async () => new Response(null, { status: 204 })));
    expect(await authService.logout()).toBeUndefined();
    expect(await userService.deactivate(9)).toBeUndefined();
    expect(fetchSpy.mock.calls.map(([, options]) => options?.method)).toEqual(["POST", "DELETE"]);
  });

  test("metadata paginasi dipertahankan dan wajib ada pada list", async () => {
    const meta = { page: 2, limit: 10, total: 12, totalPages: 2 };
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(success([{ id: 4 }], meta));
    expect((await userService.list({ page: 2, limit: 10 })).meta).toEqual(meta);
    fetchSpy.mockResolvedValue(success([]));
    await expect(userService.list()).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("galat validasi menyimpan status, kode, dan pesan per field", async () => {
    spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ success: false, message: "Periksa input.", error: {
      code: "VALIDATION_ERROR", details: [{ field: "email", message: "Email tidak valid." }],
    } }, { status: 422 }));
    try { await userService.create({ nama: "Petugas", email: "invalid", password: "test-password", role: "PETUGAS" }); }
    catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(422);
      expect(apiError.code).toBe("VALIDATION_ERROR");
      expect(apiError.fieldErrors()).toEqual({ email: "Email tidak valid." });
      expect(apiError.retryable).toBe(false);
      return;
    }
    throw new Error("Respons 422 seharusnya ditolak.");
  });

  test("respons HTML dan envelope rusak tidak diteruskan sebagai data", async () => {
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(new Response("<html>Server error</html>", { status: 502 }));
    await expect(publicService.programInfo()).rejects.toMatchObject({ status: 502, code: "INVALID_RESPONSE" });
    fetchSpy.mockResolvedValue(Response.json({ data: { id: 1 } }));
    await expect(publicService.programInfo()).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  test("galat jaringan dinormalisasi tanpa membocorkan pesan internal", async () => {
    spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("internal-address:1234"));
    await expect(publicService.programInfo()).rejects.toMatchObject({ status: 0, code: "NETWORK_ERROR", retryable: true });
    await expect(publicService.programInfo()).rejects.not.toThrow("internal-address");
  });

  test("AbortSignal diteruskan dan pembatalan bukan galat jaringan", async () => {
    const controller = new AbortController();
    const reason = new DOMException("Dibatalkan", "AbortError");
    controller.abort(reason);
    const fetchSpy = spyOn(globalThis, "fetch").mockRejectedValue(reason);
    await expect(datasetService.detail(2, { signal: controller.signal })).rejects.toBe(reason);
    expect(fetchSpy.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  test("401 privat menghapus sesi, 403 dan kegagalan login mempertahankannya", async () => {
    sessionStore.setToken("session-test");
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(failure(403));
    await expect(userService.list()).rejects.toMatchObject({ status: 403 });
    expect(sessionStore.getSnapshot().token).toBe("session-test");
    fetchSpy.mockImplementation(fetchImplementation(async () => failure(401)));
    await expect(authService.login({ email: "a@example.test", password: "wrong" })).rejects.toMatchObject({ status: 401 });
    expect(sessionStore.getSnapshot().token).toBe("session-test");
    await expect(authService.me()).rejects.toMatchObject({ status: 401 });
    expect(sessionStore.getSnapshot().token).toBeNull();
  });

  test("401 terlambat dari sesi lama tidak menghapus sesi baru", async () => {
    let resolve!: (response: Response) => void;
    spyOn(globalThis, "fetch").mockImplementation(fetchImplementation(() => new Promise<Response>(done => { resolve = done; })));
    sessionStore.setToken("old-session");
    const pending = authService.me();
    sessionStore.setToken("new-session");
    resolve(failure(401));
    await expect(pending).rejects.toMatchObject({ status: 401 });
    expect(sessionStore.getSnapshot().token).toBe("new-session");
  });
});

describe("cache API", () => {
  test("pergantian sesi menghapus cache privat dan mempertahankan cache publik", () => {
    const client = createQueryClient();
    clients.push(client);
    cleanup.push(subscribeSessionCache(client));
    sessionStore.setToken("account-one");
    const oldKey = queryKeys.users.list(sessionStore.getSnapshot().scope, {});
    client.setQueryData(oldKey, { data: [{ nama: "Akun satu" }] });
    client.setQueryData(queryKeys.public.programInfo, { data: { judul: "Program" } });
    sessionStore.setToken("account-two");
    expect(client.getQueryData(oldKey)).toBeUndefined();
    expect(client.getQueryData(queryKeys.public.programInfo)).toBeDefined();
    const newKey = queryKeys.me(sessionStore.getSnapshot().scope);
    client.setQueryData(newKey, { data: { nama: "Akun dua" } });
    sessionStore.clear();
    expect(client.getQueryData(newKey)).toBeUndefined();
  });

  test("logout membatalkan query privat yang masih berjalan", async () => {
    const client = createQueryClient();
    clients.push(client);
    cleanup.push(subscribeSessionCache(client));
    sessionStore.setToken("account-test");
    let signal: AbortSignal | undefined;
    const pending = client.fetchQuery({ queryKey: queryKeys.me(sessionStore.getSnapshot().scope), queryFn: context => {
      signal = context.signal;
      return new Promise(() => {});
    } });
    const result = pending.catch(error => error);
    sessionStore.clear();
    expect(signal?.aborted).toBe(true);
    await result;
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });

  test("query key memisahkan dataset, halaman, kategori, dan periode", () => {
    const base = queryKeys.houses.list(1, { dataset_id: 5 });
    expect(base).toEqual(queryKeys.houses.list(1, { dataset_id: 5, page: 1, limit: 20 }));
    expect(base).not.toEqual(queryKeys.houses.list(1, { dataset_id: 6 }));
    expect(base).not.toEqual(queryKeys.houses.list(1, { dataset_id: 5, page: 2 }));
    expect(base).not.toEqual(queryKeys.houses.list(1, { dataset_id: 5, kategori: "berat" }));
    expect(queryKeys.datasets.list(1, {})).not.toEqual(queryKeys.datasets.list(1, { status: "SELESAI" }));
    expect(queryKeys.public.summary({ tahun: 2026 })).not.toEqual(queryKeys.public.summary({ tahun: 2025 }));
  });

  test("query 4xx dan mutasi tidak dicoba ulang", async () => {
    const client = createQueryClient();
    clients.push(client);
    const rejected = new ApiError("Ditolak.", { status: 422, code: "VALIDATION_ERROR" });
    const query = mock(async () => { throw rejected; });
    await expect(client.fetchQuery({ queryKey: ["test"], queryFn: query })).rejects.toBe(rejected);
    expect(query).toHaveBeenCalledTimes(1);
    const mutationFn = mock(async () => { throw new ApiError("Server gagal.", { status: 500, code: "SERVER_ERROR" }); });
    const mutation = client.getMutationCache().build(client, { mutationFn });
    await expect(mutation.execute(undefined)).rejects.toMatchObject({ status: 500 });
    expect(mutationFn).toHaveBeenCalledTimes(1);
  });
});
