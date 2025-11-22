import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Wallet, LogOut, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { connectWallet, getConnectedAccount, formatAddress } from '@/lib/metamask';
import { useToast } from '@/hooks/use-toast';

export const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    const account = await getConnectedAccount();
    setWalletAddress(account);
  };

  const handleConnectWallet = async () => {
    try {
      const account = await connectWallet();
      setWalletAddress(account);
      toast({
        title: "Wallet Connected",
        description: `Connected to ${formatAddress(account)}`,
      });
    } catch (error: any) {
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg" />
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              BlockFund
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                <Link to="/create">
                  <Button variant="ghost">Create Project</Button>
                </Link>
              </>
            )}

            {walletAddress ? (
              <Button variant="outline" className="gap-2">
                <Wallet className="w-4 h-4" />
                {formatAddress(walletAddress)}
              </Button>
            ) : (
              <Button onClick={handleConnectWallet} variant="outline" className="gap-2">
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </Button>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
                  <User className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleLogout}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/register">
                  <Button>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
