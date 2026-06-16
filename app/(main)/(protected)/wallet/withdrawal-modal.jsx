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
import { Loader2 } from "lucide-react";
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
                <Button>Request Withdrawal</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Request Withdrawal</DialogTitle>
                    <DialogDescription>
                        Withdraw funds from your wallet to your local bank account.
                        Available Balance: <strong>{availableFormatted}</strong>
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (NGN)</Label>
                        <Input
                            id="amount"
                            type="number"
                            min="100"
                            max={availableBalance}
                            step="0.01"
                            placeholder="Enter amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                        />
                        {amount > availableBalance && (
                            <p className="text-xs text-destructive">Amount exceeds available balance.</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="bank">Bank</Label>
                        <Select value={bankCode} onValueChange={(val) => { setBankCode(val); setAccountName(""); setVerifyError(""); }}>
                            <SelectTrigger id="bank">
                                <SelectValue placeholder="Select Bank" />
                            </SelectTrigger>
                            <SelectContent>
                                {NIGERIAN_BANKS.map((bank) => (
                                    <SelectItem key={bank.code} value={bank.code}>
                                        {bank.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="account_number">Account Number</Label>
                        <div className="flex gap-2">
                            <Input
                                id="account_number"
                                type="text"
                                maxLength={10}
                                placeholder="10 digit account number"
                                value={accountNumber}
                                onChange={(e) => {
                                    setAccountNumber(e.target.value.replace(/\D/g, ''));
                                    setAccountName("");
                                    setVerifyError("");
                                }}
                                required
                            />
                            <Button 
                                type="button" 
                                variant="secondary" 
                                onClick={handleVerifyAccount}
                                disabled={!bankCode || accountNumber.length !== 10 || isVerifying}
                            >
                                {isVerifying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Verify
                            </Button>
                        </div>
                        {verifyError && <p className="text-xs text-destructive">{verifyError}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="account_name">Account Name</Label>
                        <Input
                            id="account_name"
                            type="text"
                            value={accountName}
                            readOnly
                            placeholder="Resolved automatically"
                            className="bg-muted"
                        />
                    </div>

                    <Button type="submit" className="w-full mt-4" disabled={!isValid}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Request
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
