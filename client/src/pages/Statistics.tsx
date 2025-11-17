import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "wouter";
import { type SortingStatistics } from "@shared/schema";
import { useMemo, useState } from "react";

export default function Statistics() {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  
  const { data: stats, isLoading, refetch } = useQuery<SortingStatistics[]>({
    queryKey: ["/api/stats"],
    refetchInterval: 2000,
  });

  const { data: folderEmails } = useQuery<SortingStatistics[]>({
    queryKey: ["/api/statistics/emails", selectedFolder],
    enabled: !!selectedFolder,
  });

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
    
    const byAction = stats.reduce((acc, stat) => {
      acc[stat.action] = (acc[stat.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostUsedAction = Object.entries(byAction).reduce((max, [action, count]) => 
      (count as number) > (byAction[max] || 0) ? action : max, Object.keys(byAction)[0] || "N/A"
    );

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7Days = stats.filter(s => new Date(s.sortedAt) > sevenDaysAgo).length;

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
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontSize: '18px' }}>Loading statistics...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', padding: '32px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif' }}>Sorting Statistics</h1>
            <p style={{ fontSize: '14px', color: '#666', fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif' }}>Track your email sorting productivity</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => refetch()} data-testid="button-refresh">Refresh</button>
            <Link href="/demo">
              <button data-testid="button-back">Back to Sorter</button>
            </Link>
          </div>
        </div>

        {/* Summary Stats Windows */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {/* Total Sorted */}
          <div className="window">
            <div className="title-bar">
              <div className="title-bar-text">Total Sorted</div>
            </div>
            <div className="window-body" style={{ padding: '16px', textAlign: 'center' }}>
              <p style={{ fontSize: '48px', fontWeight: 'bold', margin: '0', color: '#000080' }} data-testid="stat-total">
                {analytics.totalSorted}
              </p>
              <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Emails processed</p>
            </div>
          </div>

          {/* Last 7 Days */}
          <div className="window">
            <div className="title-bar">
              <div className="title-bar-text">Last 7 Days</div>
            </div>
            <div className="window-body" style={{ padding: '16px', textAlign: 'center' }}>
              <p style={{ fontSize: '48px', fontWeight: 'bold', margin: '0', color: '#000080' }} data-testid="stat-last7days">
                {analytics.last7Days}
              </p>
              <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Recent activity</p>
            </div>
          </div>

          {/* Avg Per Day */}
          <div className="window">
            <div className="title-bar">
              <div className="title-bar-text">Avg Per Day</div>
            </div>
            <div className="window-body" style={{ padding: '16px', textAlign: 'center' }}>
              <p style={{ fontSize: '48px', fontWeight: 'bold', margin: '0', color: '#000080' }} data-testid="stat-avgperday">
                {analytics.avgPerDay}
              </p>
              <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Daily average</p>
            </div>
          </div>

          {/* Most Used */}
          <div className="window">
            <div className="title-bar">
              <div className="title-bar-text">Most Used</div>
            </div>
            <div className="window-body" style={{ padding: '16px', textAlign: 'center' }}>
              <p style={{ fontSize: '32px', fontWeight: 'bold', margin: '0', color: '#000080', textTransform: 'capitalize' }} data-testid="stat-mostused">
                {analytics.mostUsedAction}
              </p>
              <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Top action</p>
            </div>
          </div>
        </div>

        {/* Sorting Breakdown */}
        <div className="window" style={{ marginBottom: '24px' }}>
          <div className="title-bar">
            <div className="title-bar-text">Sorting Breakdown</div>
          </div>
          <div className="window-body" style={{ padding: '16px' }}>
            {Object.keys(analytics.byAction).length === 0 ? (
              <p style={{ textAlign: 'center', padding: '32px', color: '#666' }}>
                No sorting data available yet. Start sorting emails to see statistics!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {Object.entries(analytics.byAction)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([action, count]) => {
                    const percentage = Math.round(((count as number) / analytics.totalSorted) * 100);
                    return (
                      <div 
                        key={action} 
                        style={{ cursor: 'pointer', padding: '12px', background: 'white', border: '2px solid #808080' }}
                        onClick={() => setSelectedFolder(action)}
                        data-testid={`folder-${action}`}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>{action}</span>
                          <span style={{ color: '#666' }}>{count} ({percentage}%)</span>
                        </div>
                        <div style={{ width: '100%', height: '20px', background: '#DFDFDF', border: '1px inset #808080' }}>
                          <div
                            style={{ 
                              width: `${percentage}%`, 
                              height: '100%', 
                              background: '#000080',
                              transition: 'width 0.3s ease'
                            }}
                            data-testid={`bar-${action}`}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="window">
          <div className="title-bar">
            <div className="title-bar-text">Recent Activity</div>
          </div>
          <div className="window-body" style={{ padding: '16px' }}>
            {!stats || stats.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '32px', color: '#666' }}>
                No activity yet. Sort some emails to see your history!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {stats
                  .slice(0, 10)
                  .map((stat, index) => (
                    <div
                      key={`${stat.messageId}-${index}`}
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        padding: '12px',
                        background: 'white',
                        border: '1px solid #808080'
                      }}
                      data-testid={`activity-${index}`}
                    >
                      <div>
                        <p style={{ fontWeight: 'bold', textTransform: 'capitalize', margin: '0 0 4px 0' }}>{stat.action}</p>
                        <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
                          Message ID: {stat.messageId.slice(0, 12)}...
                        </p>
                      </div>
                      <span style={{ fontSize: '12px', color: '#666', whiteSpace: 'nowrap' }}>
                        {new Date(stat.sortedAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Folder Emails Dialog */}
        <Dialog open={!!selectedFolder} onOpenChange={() => setSelectedFolder(null)}>
          <DialogContent style={{ maxWidth: '800px', maxHeight: '85vh', overflow: 'auto' }}>
            <DialogHeader>
              <DialogTitle style={{ textTransform: 'capitalize', fontSize: '20px', fontWeight: 'bold' }}>
                {selectedFolder} Folder
              </DialogTitle>
              <DialogDescription>
                Emails you've sorted into this folder
              </DialogDescription>
            </DialogHeader>
            
            <div style={{ marginTop: '24px' }}>
              {!folderEmails || folderEmails.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '32px', color: '#666' }}>
                  No emails in this folder yet
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {folderEmails.map((email, index) => (
                    <div
                      key={`${email.messageId}-${index}`}
                      style={{ padding: '16px', border: '2px solid #808080', background: 'white' }}
                      data-testid={`email-${index}`}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <h4 style={{ fontWeight: 'bold', margin: 0 }}>
                          {email.emailSubject || "(No Subject)"}
                        </h4>
                        <span style={{ fontSize: '12px', color: '#666', whiteSpace: 'nowrap', marginLeft: '16px' }}>
                          {new Date(email.sortedAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <p style={{ fontSize: '12px', color: '#666', margin: '0 0 8px 0' }}>
                        From: {email.emailSender || "Unknown"}
                      </p>
                      {email.emailSnippet && (
                        <p style={{ fontSize: '14px', margin: 0, color: '#333' }}>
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
