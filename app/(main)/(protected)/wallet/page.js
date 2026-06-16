import { getWallet, getTransactions, getWithdrawals } from "./actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
        <div className="p-8 max-w-4xl mx-auto w-full">
            <h1 className="text-3xl font-bold mb-8">Wallet Dashboard</h1>
            
            <Card className="mb-8 bg-primary text-primary-foreground border-transparent shadow-md">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium opacity-90">Current Balance</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <p className="text-5xl font-bold tracking-tight">{balanceFormatted}</p>
                    <WithdrawalModal availableBalance={balance} />
                </CardContent>
            </Card>

            <Tabs defaultValue="transactions" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                    <TabsTrigger value="transactions">Recent Transactions</TabsTrigger>
                    <TabsTrigger value="withdrawals">Withdrawals History</TabsTrigger>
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
