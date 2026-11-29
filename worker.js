// AutoPrint Manager - Corrected KV Deployment V2
// AutoPrint Manager CF-3 Production Deployment
export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (request.method !== "GET") {
            return new Response("Method Not Allowed", {
                status: 405
            });
        }

        if (url.pathname !== "/") {
            return new Response("Not Found", {
                status: 404
            });
        }

        try {
            const tunnelUrl = await env.AUTOPRINT_KV.get(
                "CURRENT_TUNNEL_URL"
            );

            if (tunnelUrl) {
                const target = new URL(tunnelUrl.trim());

                if (
                    target.protocol === "https:" &&
                    /^[a-z0-9-]+\.trycloudflare\.com$/.test(target.hostname) &&
                    !target.username &&
                    !target.password &&
                    !target.port
                ) {
                    return new Response(null, {
                        status: 302,
                        headers: {
                            "Location": target.origin + "/",
                            "Cache-Control": "no-store",
                            "Referrer-Policy": "no-referrer"
                        }
                    });
                }
            }
        } catch (error) {
            console.error("Tunnel configuration unavailable");
        }

        return new Response(
            "<h1>AutoPrint Manager</h1><h2>Customer Portal Offline</h2><p>Please try again shortly.</p>",
            {
                status: 503,
                headers: {
                    "Content-Type": "text/html; charset=UTF-8",
                    "Cache-Control": "no-store"
                }
            }
        );
    }
};
