"use server"

import { headers } from "next/headers"

export async function internalFetch(url, options = {}) {
    const headersList = await headers()

    const forwardedHeaders = {
        "x-internal-secret": process.env.INTERNAL_SECRET,
        "x-forwarded-for": headersList.get("x-forwarded-for") 
            ?? headersList.get("x-real-ip") 
            ?? "",
        "user-agent": headersList.get("user-agent") ?? "",
        "accept-language": headersList.get("accept-language") ?? "",
    }

    return fetch(url, {
        ...options,
        headers: {
            ...(options.headers ?? {}),
            ...forwardedHeaders,
        }
    })
}