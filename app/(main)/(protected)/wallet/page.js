import { getWallet, getTransactions, getWithdrawals } from "./actions";
import WithdrawalModal from "./withdrawal-modal";
import Link from "next/link";
import { ArrowUpRight, ArrowDownLeft, Plus, ArrowUpFromLine, Clock } from "lucide-react";
import { Card,CardContent } from "@/components/ui/card";
export const metadata = {
    title: "Wallet Dashboard",
};

export default async function WalletPage() {
    let wallet = null;
    let transactionsRes = { data: [], next_cursor: null };
    let withdrawalsRes = { data: [], next_cursor: null };
    let error = null;

    try {
        wallet = await getWallet();
        if (wallet) {
            const [tRes, wRes] = await Promise.all([
                getTransactions(),
                getWithdrawals()
            ]);
            transactionsRes = tRes;
            withdrawalsRes = wRes;
        }
    } catch (err) {
        console.error(err)
        error = err.message;
    }

    if (error) {
        return (
            <div className="p-8 max-w-4xl mx-auto w-full">
                <h1 className="text-3xl font-bold mb-8">Wallet</h1>
                <div className="bg-destructive/15 text-destructive p-4 rounded-md">
                    <p>Failed to load wallet data: {error}</p>
                </div>
            </div>
        );
    }

    if (!wallet) {
        return (
            <div className="p-8 max-w-4xl mx-auto w-full">
                <h1 className="text-3xl font-bold mb-8">Wallet</h1>
                <Card>
                    <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                        <p className="text-muted-foreground mb-4">You do not have a wallet yet. Wallets are automatically created when you create a paid community.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const balance = parseFloat(wallet.balance || 0);
    const parts = new Intl.NumberFormat('en-NG', { style: 'currency', currency: wallet.currency || 'NGN' }).formatToParts(balance);
    const integerParts = parts.filter(p => p.type !== 'decimal' && p.type !== 'fraction').map(p => p.value).join('');
    const decimalParts = parts.filter(p => p.type === 'decimal' || p.type === 'fraction').map(p => p.value).join('');

    return (
        <div className="mx-auto max-w-[820px] pt-8 pb-24 w-full px-4 sm:px-6">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="font-serif text-[32px] sm:text-[40px] font-medium text-[#F2F1ED] leading-tight tracking-tight">Wallet</h1>
                    <p className="text-[#8B8B8F] text-[14px] mt-1">Manage your funds and transactions</p>
                </div>
                <Link href="/wallet/history" className="text-[13px] font-medium text-[#8B8B8F] hover:text-[#F2F1ED] transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/5">
                    View all <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className="relative rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-gradient-to-br from-[#1C1C1D] to-[#121213] p-6 sm:p-10 shadow-2xl overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-[#F9F3E9] opacity-[0.02] rounded-full blur-[80px] pointer-events-none group-hover:opacity-[0.04] transition-opacity duration-700"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.15em] text-[#8B8B8F]">
                        <div className="w-2 h-2 rounded-full bg-[#73efa5] shadow-[0_0_12px_rgba(115,239,165,0.4)]"></div>
                        Available Balance
                    </div>
                    <div className="mt-4 flex items-baseline gap-1.5">
                        <span className="font-serif text-[48px] sm:text-[72px] font-medium leading-none text-[#F2F1ED] tracking-tight">{integerParts}</span>
                        <span className="font-serif text-[20px] sm:text-[28px] text-[#8B8B8F]">{decimalParts}</span>
                    </div>
                    <div className="mt-3 text-[14px] text-[#8B8B8F] max-w-md leading-relaxed">
                        Funds are ready to use for subscriptions, tipping creators, and supporting communities.
                    </div>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <WithdrawalModal availableBalance={balance}>
                            <button className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#F9F3E9] px-6 py-3.5 text-[14px] font-semibold text-[#18181B] hover:bg-[#EDE5D5] transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(249,243,233,0.1)] hover:shadow-[0_0_25px_rgba(249,243,233,0.2)]">
                                <ArrowUpFromLine className="h-4 w-4" /> 
                                <span>Withdraw Funds</span>
                            </button>
                        </WithdrawalModal>
                    </div>
                </div>
            </div>

            <section className="mt-12">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-[16px] font-semibold text-[#F2F1ED]">Recent Activity</h2>
                </div>
                <div className="flex flex-col gap-3">
                    {transactionsRes.data.slice(0, 5).map((t, i) => {
                        const isCredit = t.type_ === "credit" || t.type === "credit";
                        let description = t.metadata?.category?.replace("_", " ") || "Transaction";
                        if (t.metadata?.description) {
                            description = t.metadata.description;
                        }

                        const tDate = new Date(t.created_at);
                        const dateFormatted = tDate.toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' });
                        const timeFormatted = tDate.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' });

                        return (
                            <div
                                key={t.id}
                                className="group flex items-center gap-4 sm:gap-5 p-4 sm:p-5 rounded-2xl bg-[#141415] border border-[rgba(255,255,255,0.04)] hover:bg-[#1A1A1B] hover:border-[rgba(255,255,255,0.08)] transition-all"
                            >
                                <div
                                    className={`flex shrink-0 items-center justify-center h-12 w-12 rounded-xl transition-colors ${
                                        isCredit 
                                            ? "bg-[#73efa5]/10 text-[#73efa5] group-hover:bg-[#73efa5]/20" 
                                            : "bg-white/5 text-[#8B8B8F] group-hover:bg-white/10 group-hover:text-[#F2F1ED]"
                                    }`}
                                >
                                    {isCredit ? <ArrowDownLeft className="h-5 w-5" strokeWidth={2.5} /> : <ArrowUpRight className="h-5 w-5" strokeWidth={2.5} />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[15px] font-medium text-[#F2F1ED] truncate capitalize">{description}</span>
                                        {t.status === "pending" && (
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E0A836]/15 px-2 py-0.5 text-[11px] font-medium text-[#E0A836]">
                                                <Clock className="h-3 w-3" /> Pending
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[13px] text-[#8B8B8F] mt-0.5 flex items-center gap-1.5">
                                        <span>{dateFormatted}</span>
                                        <span className="text-white/20 text-[10px]">●</span>
                                        <span>{timeFormatted}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div
                                        className={`font-serif text-[18px] sm:text-[20px] font-medium tabular-nums ${
                                            isCredit ? "text-[#73efa5]" : "text-[#F2F1ED]"
                                        }`}
                                    >
                                        {isCredit ? "+" : "−"}
                                        {new Intl.NumberFormat('en-NG', { style: 'currency', currency: t.currency || 'NGN', minimumFractionDigits: 0 }).format(t.amount)}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {transactionsRes.data.length === 0 && (
                        <div className="p-12 text-center border border-dashed border-[rgba(255,255,255,0.1)] rounded-2xl">
                            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/5 mb-4">
                                <Clock className="h-5 w-5 text-[#8B8B8F]" />
                            </div>
                            <h3 className="text-[#F2F1ED] font-medium mb-1">No activity yet</h3>
                            <p className="text-[#8B8B8F] text-[14px]">Your recent transactions will appear here.</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
