import { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

const BACKEND = "http://127.0.0.1:8000";
const UPLOADS_DIR = path.join(process.cwd(), "backend", "uploads");

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PASS_HEADERS = [
  "content-type",
  "content-disposition",
  "cache-control",
  "access-control-allow-origin",
  "access-control-allow-methods",
  "access-control-allow-headers",
  "access-control-allow-credentials",
];

const MEDIA_EXT = new Set(["jpg", "jpeg", "png", "gif", "webp", "avif", "svg", "mp4", "webm", "mov", "ogv", "m4v"]);

async function serveStatic(filePath: string, request: NextRequest): Promise<Response> {
  let data: Buffer;
  try {
    data = await readFile(filePath);
  } catch {
    return new Response("Not Found", { status: 404 });
  }
  const size = data.length;

  const type = (() => {
    const ext = path.extname(filePath).slice(1).toLowerCase();
    switch (ext) {
      case "jpg":
      case "jpeg":
        return "image/jpeg";
      case "png":
        return "image/png";
      case "gif":
        return "image/gif";
      case "webp":
        return "image/webp";
      case "avif":
        return "image/avif";
      case "svg":
        return "image/svg+xml";
      case "mp4":
        return "video/mp4";
      case "webm":
        return "video/webm";
      case "mov":
        return "video/quicktime";
      case "ogv":
        return "video/ogg";
      case "m4v":
        return "video/x-m4v";
      default:
        return "application/octet-stream";
    }
  })();

  const headers: Record<string, string> = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      let end = match[2] ? parseInt(match[2], 10) : size - 1;
      if (start >= size) {
        return new Response(null, {
          status: 416,
          headers: { ...headers, "Content-Range": `bytes */${size}` },
        });
      }
      if (end >= size) end = size - 1;
      if (end < start) return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
      return new Response(data.subarray(start, end + 1) as unknown as BodyInit, {
        status: 206,
        headers: {
          ...headers,
          "Content-Length": String(end - start + 1),
          "Content-Range": `bytes ${start}-${end}/${size}`,
        },
      });
    }
  }

  return new Response(data as unknown as BodyInit, {
    status: 200,
    headers: { ...headers, "Content-Length": String(size) },
  });
}

async function handler(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/^\/api\/backend\/?/, "");
  const subpath = pathname || "";

  if (subpath.startsWith("uploads/") || subpath === "uploads") {
    const filename = subpath.replace(/^uploads\/?/, "");
    if (!filename || !MEDIA_EXT.has(path.extname(filename).slice(1).toLowerCase())) {
      return new Response("Not Found", { status: 404 });
    }
    const filePath = path.join(UPLOADS_DIR, filename);
    if (!filePath.startsWith(UPLOADS_DIR)) return new Response("Forbidden", { status: 403 });
    return serveStatic(filePath, request);
  }

  const url = new URL(subpath ? `/${subpath}` : "/", BACKEND);
  for (const [key, value] of request.nextUrl.searchParams) {
    url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = {};
  const contentType = request.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;
  const cookie = request.headers.get("cookie");
  if (cookie) headers["Cookie"] = cookie;

  const options: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method === "POST" || request.method === "PUT" || request.method === "PATCH") {
    const isForm = contentType?.startsWith("multipart/form-data");
    try {
      if (isForm) {
        const buffer = Buffer.from(await request.arrayBuffer());
        options.body = buffer as unknown as BodyInit;
        (options as RequestInit & { duplex?: string }).duplex = "half";
      } else {
        options.body = await request.text();
      }
    } catch {
      options.body = undefined;
    }
  }

  const res = await fetch(url.toString(), options);

  const outHeaders = new Headers();
  res.headers.forEach((value, key) => {
    if (PASS_HEADERS.includes(key)) outHeaders.set(key, value);
  });

  return new Response(res.body, {
    status: res.status,
    headers: outHeaders,
  });
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;