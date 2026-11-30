export const onRequestPost: PagesFunction = async () => new Response(JSON.stringify({ ok: true }), {
  status: 200,
  headers: {
    "content-type": "application/json",
    "set-cookie": "spidy_student_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0",
    "cache-control": "no-store",
  },
});
