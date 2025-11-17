import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, BarChart3, TrendingUp, Zap, Mail, RefreshCw, FolderOpen } from "lucide-react";
import { Link } from "wouter";
import { type SortingStatistics } from "@shared/schema";
import { useMemo, useState } from "react";

export default function Statistics() {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  
  const { data: stats, isLoading, refetch } = useQuery<SortingStatistics[]>({
    queryKey: ["/api/stats"],
    refetchInterval: 2000, // Auto-refresh every 2 seconds
  });

  // Fetch emails for selected folder
  const { data: folderEmails } = useQuery<SortingStatistics[]>({
    queryKey: ["/api/statistics/emails", selectedFolder],
    enabled: !!selectedFolder,
  });

  // Calculate statistics
  const analytics = useMemo(() => {
    if (!stats || stats.length === 0) {
      return {
        totalSorted: 0,
        byAction: {} as Record<string, number>,
        last7Days: 0,
        avgPerDay: 0,
        mostUsedAction: "N/A",
      };
    }

    const totalSorted = stats.length;
    
    // Count by action
    const byAction = stats.reduce((acc, stat) => {
      acc[stat.action] = (acc[stat.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Find most used action
    const mostUsedAction = Object.entries(byAction).reduce((max, [action, count]) => 
      (count as number) > (byAction[max] || 0) ? action : max, Object.keys(byAction)[0] || "N/A"
    );

    // Count last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7Days = stats.filter(s => new Date(s.sortedAt) > sevenDaysAgo).length;

    // Calculate average per day (using all-time data)
    const oldestDate = stats.length > 0 
      ? new Date(Math.min(...stats.map(s => new Date(s.sortedAt).getTime())))
      : new Date();
    const daysSinceStart = Math.max(1, Math.ceil((Date.now() - oldestDate.getTime()) / (1000 * 60 * 60 * 24)));
    const avgPerDay = Math.round(totalSorted / daysSinceStart);

    return {
      totalSorted,
      byAction,
      last7Days,
      avgPerDay,
      mostUsedAction,
    };
  }, [stats]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading statistics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-foreground">Sorting Statistics</h1>
              <Badge variant="secondary" className="animate-pulse">
                Live Updates
              </Badge>
            </div>
            <p className="text-muted-foreground">Track your email sorting productivity and patterns (refreshes every 2 seconds)</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              data-testid="button-refresh"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Link href="/">
              <Button variant="outline" size="sm" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Sorter
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Sorted</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <p className="text-3xl font-bold text-foreground" data-testid="stat-total">
                  {analytics.totalSorted}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Last 7 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <p className="text-3xl font-bold text-foreground" data-testid="stat-last7days">
                  {analytics.last7Days}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg Per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <p className="text-3xl font-bold text-foreground" data-testid="stat-avgperday">
                  {analytics.avgPerDay}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Most Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                <p className="text-2xl font-bold text-foreground capitalize" data-testid="stat-mostused">
                  {analytics.mostUsedAction}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Sorting Breakdown</CardTitle>
            <CardDescription>Distribution of emails across different categories</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(analytics.byAction).length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No sorting data available yet. Start sorting emails to see statistics!
              </p>
            ) : (
              <div className="space-y-4">
                {Object.entries(analytics.byAction)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([action, count]) => {
                    const percentage = Math.round(((count as number) / analytics.totalSorted) * 100);
                    return (
                      <div 
                        key={action} 
                        className="space-y-2 p-3 rounded-lg hover-elevate cursor-pointer transition-all"
                        onClick={() => setSelectedFolder(action)}
                        data-testid={`folder-${action}`}
                      >
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <FolderOpen className="w-4 h-4 text-primary" />
                            <span className="font-medium capitalize text-foreground">{action}</span>
                          </div>
                          <span className="text-muted-foreground">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2.5">
                          <div
                            className="bg-primary h-2.5 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                            data-testid={`bar-${action}`}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest sorting actions</CardDescription>
          </CardHeader>
          <CardContent>
            {!stats || stats.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No activity yet. Sort some emails to see your history!
              </p>
            ) : (
              <div className="space-y-3">
                {stats
                  .slice(0, 10)
                  .map((stat, index) => (
                    <div
                      key={`${stat.messageId}-${index}`}
                      className="flex items-center justify-between py-2 border-b border-border last:border-0"
                      data-testid={`activity-${index}`}
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium capitalize text-foreground">{stat.action}</p>
                        <p className="text-xs text-muted-foreground">
                          Message ID: {stat.messageId.slice(0, 12)}...
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(stat.sortedAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Folder Emails Dialog */}
        <Dialog open={!!selectedFolder} onOpenChange={() => setSelectedFolder(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="capitalize flex items-center gap-2">
                <FolderOpen className="w-5 h-5" />
                {selectedFolder} Folder
              </DialogTitle>
              <DialogDescription>
                Emails you've sorted into this folder
              </DialogDescription>
            </DialogHeader>
            
            <div className="mt-4">
              {!folderEmails || folderEmails.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No emails in this folder yet
                </p>
              ) : (
                <div className="space-y-3">
                  {folderEmails.map((email, index) => (
                    <div
                      key={`${email.messageId}-${index}`}
                      className="p-4 rounded-lg border border-border hover-elevate"
                      data-testid={`email-${index}`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground truncate">
                            {email.emailSubject || "(No Subject)"}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            From: {email.emailSender || "Unknown"}
                          </p>
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                          {new Date(email.sortedAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Badge>
                      </div>
                      {email.emailSnippet && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {email.emailSnippet}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
