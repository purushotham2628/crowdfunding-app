import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { sendTransaction } from '@/lib/metamask';
import { Clock, Target, TrendingUp, Loader2 } from 'lucide-react';

export default function ProjectDetails() {
  const { id } = useParams();
  const { token, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const projectData = await api.getProject(Number(id));
      const donationsData = await api.getProjectDonations(Number(id));
      setProject(projectData);
      setDonations(donationsData);
    } catch (error: any) {
      toast({
        title: "Error loading project",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Login required",
        description: "Please login to donate",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid amount",
        variant: "destructive",
      });
      return;
    }

    setDonating(true);
    try {
      const txHash = await sendTransaction(project.walletAddress, amount);
      await api.createDonation(project.id, parseFloat(amount), txHash, token!);
      
      toast({
        title: "Donation successful!",
        description: `Thank you for donating ${amount} ETH`,
      });
      
      fetchProjectDetails();
      setAmount('');
    } catch (error: any) {
      toast({
        title: "Donation failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setDonating(false);
    }
  };

  const handleRefund = async () => {
    if (!token) return;
    
    try {
      await api.refundProject(project.id, token);
      toast({
        title: "Refund processed",
        description: "All donations have been refunded",
      });
      fetchProjectDetails();
    } catch (error: any) {
      toast({
        title: "Refund failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) return null;

  const progress = (project.currentAmount / project.goalAmount) * 100;
  const daysLeft = Math.ceil((new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  const isExpired = daysLeft <= 0;
  const isFunded = project.currentAmount >= project.goalAmount;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-96 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg flex items-center justify-center">
              {project.imageUrl ? (
                <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <Target className="w-24 h-24 text-muted-foreground" />
              )}
            </div>

            <div>
              <h1 className="text-4xl font-bold mb-4">{project.title}</h1>
              <p className="text-muted-foreground mb-4">by {project.creatorName}</p>
              <p className="text-lg">{project.description}</p>
            </div>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4">Recent Donations</h2>
                {donations.length === 0 ? (
                  <p className="text-muted-foreground">No donations yet. Be the first!</p>
                ) : (
                  <div className="space-y-3">
                    {donations.map((donation) => (
                      <div key={donation.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm">{donation.donorName || 'Anonymous'}</span>
                        <span className="font-semibold">{donation.amount} ETH</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <Progress value={progress} className="h-3" />
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-2xl">{project.currentAmount} ETH</span>
                    <span className="text-muted-foreground">of {project.goalAmount} ETH</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-success" />
                    <span>{Math.round(progress)}% funded</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className={`w-5 h-5 ${isExpired ? 'text-destructive' : 'text-muted-foreground'}`} />
                    <span>{isExpired ? 'Campaign ended' : `${daysLeft} days left`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    <span>{donations.length} backers</span>
                  </div>
                </div>

                {!isExpired && !isFunded && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Donation Amount (ETH)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                    <Button 
                      onClick={handleDonate} 
                      className="w-full" 
                      size="lg"
                      disabled={donating}
                    >
                      {donating ? 'Processing...' : 'Back this Project'}
                    </Button>
                  </div>
                )}

                {isExpired && !isFunded && (
                  <Button 
                    onClick={handleRefund} 
                    variant="destructive" 
                    className="w-full"
                  >
                    Request Refund
                  </Button>
                )}

                {isFunded && (
                  <div className="p-4 bg-success/10 rounded-lg text-center">
                    <p className="font-semibold text-success">Successfully Funded! 🎉</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
