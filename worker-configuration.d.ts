declare namespace Cloudflare {
  interface Env {
    ASSETS: Fetcher;
    DB: D1Database;
    IMAGES: ImagesBinding;
    INTAKE_EMAIL: SendEmail;
    TURNSTILE_SECRET_KEY: string;
  }
}
