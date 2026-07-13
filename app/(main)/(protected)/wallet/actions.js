"use server";

import { internalFetch } from "@/lib/internal-fetch";
import { cookies } from "next/headers";

export async function getWallet() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");
    console.log(token)
    console.log(process.env.NEXT_PUBLIC_WALLET_API_URL)
    const response = await internalFetch(`${process.env.NEXT_PUBLIC_WALLET_API_URL}/wallet`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });
    if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error("Failed to fetch wallet");
    }

    return await response.json();
}

export async function getTransactions(cursor = null) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const url = new URL(`${process.env.NEXT_PUBLIC_WALLET_API_URL}/wallet/transactions`);
    if (cursor) {
        url.searchParams.append("cursor", cursor);
    }

    const response = await internalFetch(url.toString(), {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch transactions");
    }

    return await response.json();
}

export async function getWithdrawals(cursor = null) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const url = new URL(`${process.env.NEXT_PUBLIC_WALLET_API_URL}/wallet/withdrawals`);
    if (cursor) {
        url.searchParams.append("cursor", cursor);
    }

    const response = await internalFetch(url.toString(), {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch withdrawals");
    }

    return await response.json();
}

export async function resolveBankAccount(bankCode, accountNumber) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const url = new URL(`${process.env.NEXT_PUBLIC_WALLET_API_URL}/wallet/verify-account`);
    url.searchParams.append("bank_code", bankCode);
    url.searchParams.append("account_number", accountNumber);

    const response = await internalFetch(url.toString(), {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(err || "Failed to resolve account");
    }

    return await response.json();
}

export async function requestWithdrawal(data) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const response = await internalFetch(`${process.env.NEXT_PUBLIC_WALLET_API_URL}/wallet/withdraw`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(err || "Failed to request withdrawal");
    }

    return await response.json();
}

export async function getBanks() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const response = await internalFetch(`${process.env.NEXT_PUBLIC_WALLET_API_URL}/wallet/banks`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch banks");
    }

    return await response.json();
}

