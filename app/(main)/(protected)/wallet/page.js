import { getWallet, getTransactions, getWithdrawals } from "./actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import TransactionsTab from "./transactions-tab";
import WithdrawalsTab from "./withdrawals-tab";
import WithdrawalModal from "./withdrawal-modal";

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
    const balanceFormatted = new Intl.NumberFormat('en-NG', { style: 'currency', currency: wallet.currency || 'NGN' }).format(balance);

    return (
        <div className="p-4 sm:p-8 max-w-4xl mx-auto w-full">
            <div className="mb-10">
                <h1 className="text-4xl md:text-5xl font-bold font-serif tracking-tight mb-2 text-white">Wallet</h1>
                <p className="text-white/50 text-sm font-medium">Manage your earnings and transactions.</p>
            </div>
            
            <Card className="mb-10 bg-[#1a1a1a] text-white rounded-[24px] shadow-2xl p-2 sm:p-4 border border-white/5">
                <CardHeader className="pb-0 pt-4 px-6">
                    <CardTitle className="text-[11px] font-bold text-white/50 tracking-widest uppercase">Current Balance</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 px-6 pb-6 pt-1">
                    <p className="text-6xl font-bold font-serif tracking-tighter">{balanceFormatted}</p>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <WithdrawalModal availableBalance={balance} />
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="transactions" className="w-full">
                <TabsList className="flex w-full justify-start border-b border-white/10 rounded-none bg-transparent h-auto p-0 gap-6 mb-6">
                    <TabsTrigger value="transactions" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-white data-[state=active]:text-white rounded-none border-b-2 border-transparent px-0 py-3 text-sm font-bold text-white/50 transition-colors hover:text-white">Recent Transactions</TabsTrigger>
                    <TabsTrigger value="withdrawals" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-white data-[state=active]:text-white rounded-none border-b-2 border-transparent px-0 py-3 text-sm font-bold text-white/50 transition-colors hover:text-white">Withdrawals History</TabsTrigger>
                </TabsList>
                
                <TabsContent value="transactions">
                    <TransactionsTab 
                        initialTransactions={transactionsRes.data} 
                        initialNextCursor={transactionsRes.next_cursor} 
                    />
                </TabsContent>
                
                <TabsContent value="withdrawals">
                    <WithdrawalsTab 
                        initialWithdrawals={withdrawalsRes.data} 
                        initialNextCursor={withdrawalsRes.next_cursor} 
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}
