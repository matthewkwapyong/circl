"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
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
import { resolveBankAccount, requestWithdrawal } from "./actions";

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

export default function WithdrawalModal({ availableBalance }) {
    const [isOpen, setIsOpen] = useState(false);
    const [amount, setAmount] = useState("");
    const [bankCode, setBankCode] = useState("");
    const [accountNumber, setAccountNumber] = useState("");
    const [accountName, setAccountName] = useState("");

    const [isVerifying, setIsVerifying] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [verifyError, setVerifyError] = useState("");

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
        e.preventDefault();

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
                <button className="flex-1 sm:flex-none rounded-full bg-[#e6e2db] hover:bg-[#d6d2cb] text-black font-medium px-6 py-2.5 shadow-sm border border-transparent transition-colors text-sm">Withdraw</button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px] bg-[#111111] border-transparent rounded-2xl p-8 shadow-2xl">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-3xl  text-white tracking-tight">Request Withdrawal</DialogTitle>
                    <DialogDescription className="text-sm text-[#8B8B8F] mt-1.5">
                        Securely transfer funds to your verified account.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="amount" className="text-[10px] uppercase tracking-widest text-[#8a8174] font-bold">Amount</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-white/50 text-sm">NGN</span>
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
                                className="pl-14 bg-[#1c1c1c] border-transparent text-white placeholder:text-white/20 h-12 rounded-xl focus-visible:ring-1 focus-visible:ring-white/10"
                            />
                        </div>
                        {amount > availableBalance && (
                            <p className="text-xs text-red-400">Amount exceeds available balance.</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="bank" className="text-[10px] uppercase tracking-widest text-[#8a8174] font-bold">Select Bank</Label>
                        <Select value={bankCode} onValueChange={(val) => { setBankCode(val); setAccountName(""); setVerifyError(""); }}>
                            <SelectTrigger id="bank" className="bg-[#1c1c1c] border-transparent text-white h-12 rounded-xl focus:ring-1 focus:ring-white/10 px-4">
                                <SelectValue placeholder="Choose financial institution" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1c1c1c] border-white/10 text-white rounded-xl">
                                {NIGERIAN_BANKS.map((bank) => (
                                    <SelectItem key={bank.code} value={bank.code} className="focus:bg-white/10 focus:text-white cursor-pointer">
                                        {bank.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="account_number" className="text-[10px] uppercase tracking-widest text-[#8a8174] font-bold">Account Number</Label>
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
                                className="bg-[#1c1c1c] border-transparent text-white placeholder:text-white/20 h-12 rounded-xl focus-visible:ring-1 focus-visible:ring-white/10 pr-24 px-4 tracking-widest"
                            />
                            <button
                                type="button"
                                onClick={handleVerifyAccount}
                                disabled={!bankCode || accountNumber.length !== 10 || isVerifying}
                                className="absolute right-2 h-8 px-4 rounded-full bg-[#d4c8b8] text-black text-[10px] font-bold uppercase tracking-widest hover:bg-[#c2b5a5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                            >
                                {isVerifying ? <Loader2 className="h-3 w-3 animate-spin" /> : "Verify"}
                            </button>
                        </div>
                        {verifyError && <p className="text-xs text-red-400">{verifyError}</p>}
                    </div>
                    {accountName && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="account_name" className="text-[10px] uppercase tracking-widest text-[#8a8174] font-bold">Account Name</Label>
                                <div className="relative flex items-center">
                                    <Input
                                        id="account_name"
                                        type="text"
                                        value={accountName || "..."}
                                        readOnly
                                        placeholder=""
                                        className={`bg-[#1c1c1c] border-transparent text-white/90 italic font-medium tracking-wide h-12 rounded-xl px-4 focus-visible:ring-0 cursor-default ${!accountName && 'opacity-0'}`}
                                    />
                                    {accountName && (
                                        <CheckCircle2 size={16} className="absolute right-4 text-[#59c381]" />
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    <div className="pt-6">
                        <button
                            type="submit"
                            className="w-full h-12 rounded-full bg-white hover:bg-white/90 text-black text-[11px] font-bold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!isValid}
                        >
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                                <>
                                    Submit Request <ArrowRight size={14} />
                                </>
                            )}
                        </button>

                        <p className="text-center text-[#8B8B8F]/70 text-[9px] mt-6 tracking-wide">
                            Withdrawals are typically processed within 24 hours.
                        </p>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
