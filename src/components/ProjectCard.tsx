import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Clock, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProjectCardProps {
  id: number;
  title: string;
  description: string;
  goalAmount: number;
  currentAmount: number;
  deadline: string;
  imageUrl?: string;
  creatorName: string;
}

export const ProjectCard = ({
  id,
  title,
  description,
  goalAmount,
  currentAmount,
  deadline,
  imageUrl,
  creatorName,
}: ProjectCardProps) => {
  const progress = (currentAmount / goalAmount) * 100;
  const daysLeft = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  const isExpired = daysLeft <= 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <Target className="w-16 h-16 text-muted-foreground" />
        )}
      </div>
      
      <CardHeader>
        <CardTitle className="line-clamp-1">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">by {creatorName}</p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-sm">
            <span className="font-semibold">{currentAmount} ETH</span>
            <span className="text-muted-foreground">of {goalAmount} ETH</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className={isExpired ? 'text-destructive' : 'text-muted-foreground'}>
              {isExpired ? 'Expired' : `${daysLeft} days left`}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-success" />
            <span className="text-muted-foreground">{Math.round(progress)}%</span>
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <Link to={`/project/${id}`} className="w-full">
          <Button className="w-full">View Details</Button>
        </Link>
      </CardFooter>
    </Card>
  );
};
