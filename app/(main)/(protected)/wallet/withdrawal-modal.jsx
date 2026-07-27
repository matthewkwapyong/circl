"use client";

import { useState,useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { checkSuspendedUser } from "@/lib/auth-guard";
import { useSessionStore } from "@/app/store/session";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { resolveBankAccount, requestWithdrawal, getBanks } from "./actions";

const NIGERIAN_BANKS = [
    { code: "044", name: "Access Bank" },
    { code: "058", name: "GTBank" },
    { code: "011", name: "First Bank" },
    { code: "057", name: "Zenith Bank" },
    { code: "033", name: "UBA" },
    { code: "232", name: "Sterling Bank" },
    { code: "090267", name: "Kuda Bank" },
    { code: "100004", name: "Opay" },
    { code: "100033", name: "Palmpay" },
];

export default function WithdrawalModal({ availableBalance, children }) {
    const [isOpen, setIsOpen] = useState(false);
    const [amount, setAmount] = useState("");
    const [bankCode, setBankCode] = useState("");
    const [accountNumber, setAccountNumber] = useState("");
    const [accountName, setAccountName] = useState("");
    const [banks, setBanks] = useState(NIGERIAN_BANKS);

    const [isVerifying, setIsVerifying] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [verifyError, setVerifyError] = useState("");

    useEffect(() => {
        const fetchBanks = async () => {
            try {
                const list = await getBanks();
                if (list && list.length > 0) {
                    // Sort alphabetically by name
                    const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));
                    setBanks(sorted);
                }
            } catch (err) {
                console.error("Failed to load banks dynamically:", err);
            }
        };
        fetchBanks();
    }, []);

    const router = useRouter();

    const handleVerifyAccount = async () => {
        if (!bankCode || accountNumber.length !== 10) return;

        setVerifyError("");
        setAccountName("");
        setIsVerifying(true);

        try {
            const res = await resolveBankAccount(bankCode, accountNumber);
            setAccountName(res.data.account_name);
            toast.success("Account verified.");
        } catch (err) {
            console.error(err)
            setVerifyError("Could not verify account. Please check the details.");
            toast.error("Failed to verify account.");
        } finally {
            setIsVerifying(false);
        }
    };

    const handleSubmit = async (e) => {
        const user = useSessionStore.getState().user;
        if (checkSuspendedUser(user)) return;

        const numAmount = parseFloat(amount);
        if (numAmount <= 0 || numAmount > availableBalance) {
            toast.error("Invalid withdrawal amount.");
            return;
        }

        if (!accountName) {
            toast.error("Please verify your account first.");
            return;
        }

        setIsSubmitting(true);
        try {
            await requestWithdrawal({
                amount: numAmount,
                bank_code: bankCode,
                account_number: accountNumber,
                account_name: accountName
            });
            toast.success("Withdrawal requested successfully!");
            setIsOpen(false);

            // Reset form
            setAmount("");
            setBankCode("");
            setAccountNumber("");
            setAccountName("");

            router.refresh();
        } catch (err) {
            toast.error(err.message || "Failed to process withdrawal.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const isValid = amount > 0 && amount <= availableBalance && accountName && !isVerifying && !isSubmitting;

    const availableFormatted = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(availableBalance);

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children || <button className="flex-1 sm:flex-none rounded-full bg-[#e6e2db] hover:bg-[#d6d2cb] text-black font-medium px-6 py-2.5 shadow-sm border border-transparent transition-colors text-sm">Withdraw</button>}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px] bg-[#111111] border-transparent rounded-2xl p-8 ">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-3xl  text-white tracking-tight">Request Withdrawal</DialogTitle>
                    <DialogDescription className="text-sm text-[#8B8B8F] mt-1.5">
                        Securely transfer funds to your verified account.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <label className="block">
                        <div className="mb-1.5 flex items-center justify-between text-[12.5px] ">
                            <span>Amount (NGN)</span>
                        </div>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2  text-[13px] font-medium">NGN</span>
                            <Input
                                id="amount"
                                type="number"
                                min="100"
                                max={availableBalance}
                                step="0.01"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                                className="h-11 w-full rounded-md border border-border bg-[#1c1c1c] px-3 pl-12 text-[14.5px] focus:border-border-strong focus:outline-none"
                            />
                        </div>
                        {amount > availableBalance && (
                            <div className="mt-1.5 text-[12px] text-red-400">Amount exceeds available balance.</div>
                        )}
                    </label>

                    <label className="block">
                        <div className="mb-1.5 flex items-center justify-between text-[12.5px] ">
                            <span>Select Bank</span>
                        </div>
                        <Select value={bankCode} onValueChange={(val) => { setBankCode(val); setAccountName(""); setVerifyError(""); }}>
                            <SelectTrigger id="bank" className="h-11 w-full rounded-md border border-border bg-[#1c1c1c] px-3 text-[14.5px]focus:border-border-strong focus:outline-none focus:ring-0">
                                <SelectValue placeholder="Choose financial institution" />
                            </SelectTrigger>
                            <SelectContent className="border-border bg-[#1c1c1c]">
                                {banks.map((bank) => (
                                    <SelectItem key={bank.code} value={bank.code} className="focus:bg-surface-elevated cursor-pointer">
                                        {bank.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </label>

                    <label className="block">
                        <div className="mb-1.5 flex items-center justify-between text-[12.5px] ">
                            <span>Account Number</span>
                        </div>
                        <div className="relative flex items-center">
                            <Input
                                id="account_number"
                                type="text"
                                maxLength={10}
                                placeholder="0000000000"
                                value={accountNumber}
                                onChange={(e) => {
                                    setAccountNumber(e.target.value.replace(/\D/g, ''));
                                    setAccountName("");
                                    setVerifyError("");
                                }}
                                required
                                className="h-11 w-full rounded-md border border-border bg-[#1c1c1c] px-3 pr-24 text-[14.5px]  focus:border-border-strong focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={handleVerifyAccount}
                                disabled={!bankCode || accountNumber.length !== 10 || isVerifying}
                                className="absolute right-1.5 h-8 rounded-md bg-cream/10 px-3 text-[12px] font-medium hover:bg-cream/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center"
                            >
                                {isVerifying ? <Loader2 className="h-3 w-3 animate-spin" /> : "Verify"}
                            </button>
                        </div>
                        {verifyError && <div className="mt-1.5 text-[12px] text-red-400">{verifyError}</div>}
                    </label>

                    {accountName && (
                        <label className="block">
                            <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                                <span>Account Name</span>
                            </div>
                            <div className="relative flex items-center">
                                <Input
                                    id="account_name"
                                    type="text"
                                    value={accountName || "..."}
                                    readOnly
                                    placeholder=""
                                    className={`h-11 w-full rounded-md border border-border bg-[#1c1c1c] px-3 pr-10 text-[14.5px] font-medium  focus:outline-none cursor-default ${!accountName && 'opacity-0'}`}
                                />
                                {accountName && (
                                    <CheckCircle2 size={16} className="absolute right-3 text-sage" />
                                )}
                            </div>
                        </label>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="w-full h-12 rounded-2xl bg-white hover:bg-white/90 text-black text-[11px] font-bold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!isValid}
                        >
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Request"}
                        </button>

                        <p className="mt-4 text-center text-[12px] text-cream-soft">
                            Withdrawals are typically processed within 24 hours.
                        </p>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
