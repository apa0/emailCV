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
        <p className="text-xl font-serif text-muted-foreground">Loading statistics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        {/* Retro Header */}
        <div className="mb-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <h1 className="text-5xl font-serif font-bold text-foreground">Sorting Statistics</h1>
              <Badge variant="secondary" className="animate-pulse rounded-full px-4 py-1.5">
                Live Updates
              </Badge>
            </div>
            <p className="text-lg text-muted-foreground">Track your email sorting productivity and patterns (refreshes every 2 seconds)</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-full px-6 btn-tactile"
              data-testid="button-refresh"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Link href="/">
              <Button variant="outline" size="sm" className="rounded-full px-6 btn-tactile" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Sorter
              </Button>
            </Link>
          </div>
        </div>

        {/* Retro Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Card className="border-[3px] rounded-3xl shadow-xl hover-elevate transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Sorted</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <p className="text-4xl font-serif font-bold text-foreground" data-testid="stat-total">
                  {analytics.totalSorted}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[3px] rounded-3xl shadow-xl hover-elevate transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Last 7 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <p className="text-4xl font-serif font-bold text-foreground" data-testid="stat-last7days">
                  {analytics.last7Days}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[3px] rounded-3xl shadow-xl hover-elevate transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Avg Per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <p className="text-4xl font-serif font-bold text-foreground" data-testid="stat-avgperday">
                  {analytics.avgPerDay}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[3px] rounded-3xl shadow-xl hover-elevate transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Most Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <p className="text-3xl font-serif font-bold text-foreground capitalize" data-testid="stat-mostused">
                  {analytics.mostUsedAction}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Retro Actions Breakdown */}
        <Card className="border-[3px] rounded-3xl shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl font-serif font-bold">Sorting Breakdown</CardTitle>
            <CardDescription className="text-base">Distribution of emails across different categories</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(analytics.byAction).length === 0 ? (
              <p className="text-muted-foreground text-center py-12 text-lg font-serif">
                No sorting data available yet. Start sorting emails to see statistics!
              </p>
            ) : (
              <div className="space-y-5">
                {Object.entries(analytics.byAction)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([action, count]) => {
                    const percentage = Math.round(((count as number) / analytics.totalSorted) * 100);
                    return (
                      <div 
                        key={action} 
                        className="space-y-3 p-5 rounded-2xl hover-elevate cursor-pointer transition-all border-2 border-transparent hover:border-primary/30"
                        onClick={() => setSelectedFolder(action)}
                        data-testid={`folder-${action}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                              <FolderOpen className="w-5 h-5 text-primary" />
                            </div>
                            <span className="font-serif font-bold text-lg capitalize text-foreground">{action}</span>
                          </div>
                          <span className="text-muted-foreground font-medium text-base">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        {/* Retro rounded progress bar */}
                        <div className="w-full bg-muted/50 rounded-full h-4 overflow-hidden border-2 border-muted">
                          <div
                            className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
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

        {/* Retro Recent Activity */}
        <Card className="mt-8 border-[3px] rounded-3xl shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl font-serif font-bold">Recent Activity</CardTitle>
            <CardDescription className="text-base">Your latest sorting actions</CardDescription>
          </CardHeader>
          <CardContent>
            {!stats || stats.length === 0 ? (
              <p className="text-muted-foreground text-center py-12 text-lg font-serif">
                No activity yet. Sort some emails to see your history!
              </p>
            ) : (
              <div className="space-y-2">
                {stats
                  .slice(0, 10)
                  .map((stat, index) => (
                    <div
                      key={`${stat.messageId}-${index}`}
                      className="flex items-center justify-between py-4 px-4 rounded-xl hover-elevate border border-transparent hover:border-border/50 transition-all"
                      data-testid={`activity-${index}`}
                    >
                      <div className="flex-1">
                        <p className="text-base font-semibold capitalize text-foreground">{stat.action}</p>
                        <p className="text-sm text-muted-foreground font-medium">
                          Message ID: {stat.messageId.slice(0, 12)}...
                        </p>
                      </div>
                      <Badge variant="secondary" className="rounded-full px-4 py-1.5">
                        {new Date(stat.sortedAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Badge>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Retro Folder Emails Dialog */}
        <Dialog open={!!selectedFolder} onOpenChange={() => setSelectedFolder(null)}>
          <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl border-[3px]">
            <DialogHeader>
              <DialogTitle className="capitalize flex items-center gap-3 text-3xl font-serif font-bold">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <FolderOpen className="w-6 h-6 text-primary" />
                </div>
                {selectedFolder} Folder
              </DialogTitle>
              <DialogDescription className="text-base mt-2">
                Emails you've sorted into this folder
              </DialogDescription>
            </DialogHeader>
            
            <div className="mt-6">
              {!folderEmails || folderEmails.length === 0 ? (
                <p className="text-muted-foreground text-center py-12 text-lg font-serif">
                  No emails in this folder yet
                </p>
              ) : (
                <div className="space-y-4">
                  {folderEmails.map((email, index) => (
                    <div
                      key={`${email.messageId}-${index}`}
                      className="p-6 rounded-2xl border-2 border-border hover-elevate transition-all"
                      data-testid={`email-${index}`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-serif font-bold text-xl text-foreground mb-1">
                            {email.emailSubject || "(No Subject)"}
                          </h4>
                          <p className="text-base text-muted-foreground">
                            From: {email.emailSender || "Unknown"}
                          </p>
                        </div>
                        <Badge variant="secondary" className="shrink-0 rounded-full px-4 py-2">
                          {new Date(email.sortedAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Badge>
                      </div>
                      {email.emailSnippet && (
                        <p className="text-base text-foreground/80 line-clamp-2 leading-relaxed">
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
