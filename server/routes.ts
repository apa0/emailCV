import type { Express } from "express";
import { createServer, type Server } from "http";
import { 
  getAuthUrl, 
  getTokensFromCode, 
  getGmailClient, 
  isAuthenticated,
  clearAuth,
  getHeader,
  getUserId
} from "./gmail";
import { 
  labelMessageSchema, 
  undoActionSchema, 
  insertUserPreferencesSchema,
  insertSortingStatisticsSchema,
  type GmailMessage 
} from "@shared/schema";
import { storage } from "./storage";

// Helper function to decode Gmail message body
function getEmailBody(payload: any): string {
  if (!payload) return '';
  
  let body = '';
  
  // Check if body data exists directly in payload
  if (payload.body?.data) {
    body = Buffer.from(payload.body.data, 'base64url').toString('utf-8');
  }
  // Check if body is in parts (multipart message)
  else if (payload.parts) {
    for (const part of payload.parts) {
      // Look for text/plain part first
      if (part.mimeType === 'text/plain' && part.body?.data) {
        body = Buffer.from(part.body.data, 'base64url').toString('utf-8');
        break;
      }
      // Fallback to text/html if no plain text
      if (part.mimeType === 'text/html' && part.body?.data && !body) {
        const htmlBody = Buffer.from(part.body.data, 'base64url').toString('utf-8');
        // Strip HTML tags for plain text display
        body = htmlBody.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
      // Recursively check nested parts
      if (part.parts && !body) {
        body = getEmailBody(part);
      }
    }
  }
  
  return body.trim();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // OAuth Routes
  // GET /api/oauth/google/start - Start OAuth flow
  app.get("/api/oauth/google/start", (req, res) => {
    try {
      const authUrl = getAuthUrl(req);
      res.json({ authUrl });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to generate auth URL", message: error.message });
    }
  });

  // GET /oauth2callback - Handle OAuth callback
  app.get("/oauth2callback", async (req, res) => {
    try {
      const code = req.query.code as string;
      const state = req.query.state as string;
      
      if (!code) {
        return res.status(400).send('Authorization code missing');
      }

      // Verify state to prevent CSRF attacks
      if (!state || state !== req.session.oauthState) {
        console.error('Invalid OAuth state parameter');
        return res.status(403).send('Invalid state parameter - possible CSRF attack');
      }

      // Clear the state after verification
      req.session.oauthState = null;

      const tokens = await getTokensFromCode(code);
      req.session.googleTokens = {
        access_token: tokens.access_token || null,
        refresh_token: tokens.refresh_token || null,
        scope: tokens.scope,
        token_type: tokens.token_type || undefined,
        expiry_date: tokens.expiry_date || null,
      };

      // Redirect to app with success
      res.redirect('/?auth=success');
    } catch (error: any) {
      console.error('OAuth callback error:', error);
      res.redirect('/?auth=error');
    }
  });

  // POST /api/oauth/google/logout - Clear OAuth session
  app.post("/api/oauth/google/logout", (req, res) => {
    clearAuth(req);
    res.json({ success: true });
  });

  // GET /api/gmail/status - Check Gmail connection status
  app.get("/api/gmail/status", async (req, res) => {
    try {
      const authenticated = isAuthenticated(req);
      if (!authenticated) {
        return res.json({ connected: false, needsAuth: true });
      }
      
      // Try to get client to verify token is still valid
      await getGmailClient(req);
      res.json({ connected: true });
    } catch (error: any) {
      res.json({ connected: false, error: error.message });
    }
  });

  // GET /api/gmail/messages - Fetch inbox messages
  app.get("/api/gmail/messages", async (req, res) => {
    let useMockData = false;
    let scopeErrorMessage = '';

    try {
      // Check if authenticated
      if (!isAuthenticated(req)) {
        useMockData = true;
        scopeErrorMessage = 'Not authenticated with Google. Please sign in. Using demo data.';
      } else {
        // Try real Gmail API first
        const gmail = await getGmailClient(req);
      
        try {
          const listResponse = await gmail.users.messages.list({
          userId: 'me',
          maxResults: 50,
          q: 'in:inbox',
        });

        const messages = listResponse.data.messages || [];
        if (messages.length === 0) {
          return res.json([]);
        }

        const messageDetails = await Promise.all(
          messages.slice(0, 20).map(async (msg) => {
            const detail = await gmail.users.messages.get({
              userId: 'me',
              id: msg.id!,
              format: 'full',
            });

            const headers = detail.data.payload?.headers || [];
            const from = getHeader(headers, 'from');
            const subject = getHeader(headers, 'subject');
            
            const fromMatch = from.match(/^(.*?)\s*<(.+?)>$/);
            const senderName = fromMatch ? fromMatch[1].trim() : from;
            const senderEmail = fromMatch ? fromMatch[2].trim() : from;

            // Extract full email body
            const fullBody = getEmailBody(detail.data.payload);

            const gmailMessage: GmailMessage = {
              id: detail.data.id!,
              threadId: detail.data.threadId!,
              sender: senderName || senderEmail,
              senderEmail: senderEmail,
              subject: subject || '(No Subject)',
              snippet: detail.data.snippet || '',
              body: fullBody || detail.data.snippet || '',
              timestamp: parseInt(detail.data.internalDate || '0'),
              labelIds: detail.data.labelIds || [],
            };

            return gmailMessage;
          })
        );

          return res.json(messageDetails);
        } catch (gmailError: any) {
          // Check if it's a scope/permission error
          if (gmailError.code === 403 || gmailError.message?.includes('insufficient')) {
            console.warn('Gmail API scope insufficient - falling back to mock data');
            useMockData = true;
            scopeErrorMessage = 'Gmail connector requires gmail.readonly and gmail.modify scopes. Using demo data.';
          } else {
            throw gmailError;
          }
        }
      }
    } catch (error: any) {
      console.error("Error connecting to Gmail:", error);
      useMockData = true;
      scopeErrorMessage = 'Could not connect to Gmail. Using demo data.';
    }

    // If we reach here, use mock data
    if (useMockData) {

      // Mock data for demonstration (remove this when proper Gmail scopes are available)
      const mockMessages: GmailMessage[] = [
        {
          id: "msg-001",
          threadId: "thread-001",
          sender: "Sarah Johnson",
          senderEmail: "sarah.johnson@techcorp.com",
          subject: "Q4 Marketing Campaign Review",
          snippet: "Hi team, I wanted to share the preliminary results from our Q4 marketing campaign. The engagement metrics have exceeded our initial projections by 23%, and we're seeing particularly strong performance in the 25-34 demographic...",
          body: `Hi team,

I wanted to share the preliminary results from our Q4 marketing campaign. The engagement metrics have exceeded our initial projections by 23%, and we're seeing particularly strong performance in the 25-34 demographic.

Key Highlights:
• Click-through rate: 4.2% (target was 3.5%)
• Conversion rate: 2.8% (up from 2.1% last quarter)
• Social media engagement: +45% across all platforms
• Email open rate: 28.5% (industry average is 21%)

The video content we produced for Instagram and TikTok has been particularly successful, with our "Behind the Scenes" series generating over 2.3M views and 150K shares. The influencer partnerships also exceeded expectations, with an average ROI of 5.2x.

Areas for improvement:
- LinkedIn engagement was lower than expected (only 12% increase)
- Desktop conversion rate still lags behind mobile (1.8% vs 3.2%)
- Blog traffic growth was modest at 8%

I've attached the full analytics report and would love to schedule a call next week to discuss the findings in detail and plan our strategy for Q1.

Best regards,
Sarah`,
          timestamp: Date.now() - 3600000,
          labelIds: ["INBOX", "UNREAD"],
        },
        {
          id: "msg-002",
          threadId: "thread-002",
          sender: "LinkedIn",
          senderEmail: "notifications@linkedin.com",
          subject: "You have 5 new connection requests",
          snippet: "People are checking out your profile! You have pending connection requests from Alex Chen, Marketing Director at InnovateTech, Maria Garcia, Senior Designer at CreativeStudio, and 3 others. Connect now to expand your professional network and discover new career opportunities. These professionals found your skills and experience interesting and want to add you to their network.",
          timestamp: Date.now() - 7200000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-003",
          threadId: "thread-003",
          sender: "GitHub",
          senderEmail: "noreply@github.com",
          subject: "[replit/agent] New issue: Feature request for dark mode",
          snippet: "A new issue was opened in replit/agent by user @darkmode_fan. Issue #1234: Feature request for dark mode. Description: It would be great to have a dark mode option for better viewing in low-light conditions. This has been requested by multiple users in the community and would significantly improve the user experience for developers who prefer darker themes.",
          timestamp: Date.now() - 10800000,
          labelIds: ["INBOX", "IMPORTANT"],
        },
        {
          id: "msg-004",
          threadId: "thread-004",
          sender: "TechWeekly Newsletter",
          senderEmail: "newsletter@techweekly.com",
          subject: "🚀 This Week in Tech: AI Breakthroughs and More",
          snippet: "Welcome to your weekly tech digest! Top stories this week: 1) New AI model achieves human-level performance on complex reasoning tasks, 2) Major cloud provider announces 40% price reduction, 3) Open source project reaches 100k stars, 4) Revolutionary battery technology promises 10x longer device life, 5) Cybersecurity alert: New vulnerability discovered in popular framework.",
          timestamp: Date.now() - 86400000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-005",
          threadId: "thread-005",
          sender: "Amazon Web Services",
          senderEmail: "billing@aws.amazon.com",
          subject: "Your AWS billing alert for November",
          snippet: "Your AWS usage has reached 80% of your budgeted amount for November. Current charges: $1,234.56. Primary services: EC2 ($567.89), S3 ($345.67), Lambda ($123.45). Review your usage dashboard for detailed breakdown and optimization recommendations to reduce costs.",
          timestamp: Date.now() - 172800000,
          labelIds: ["INBOX", "IMPORTANT"],
        },
        {
          id: "msg-006",
          threadId: "thread-006",
          sender: "Marcus Williams",
          senderEmail: "marcus.w@designstudio.io",
          subject: "Re: Project timeline discussion",
          snippet: "Thanks for the update! I agree with pushing the deadline by a week to ensure quality. Let's schedule a call tomorrow at 2 PM to discuss the updated mockups. I've attached the revised designs incorporating the feedback from last week's meeting. The new color scheme and layout adjustments should address all the concerns raised by the stakeholders.",
          timestamp: Date.now() - 259200000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-007",
          threadId: "thread-007",
          sender: "Zoom",
          senderEmail: "no-reply@zoom.us",
          subject: "Meeting recording is now available",
          snippet: "The recording for 'All Hands Meeting - November 2024' is now ready to view. Duration: 1 hour 23 minutes. The transcript and chat history are also available. Access the recording from your Zoom dashboard or click the link below. Password: meet2024.",
          timestamp: Date.now() - 345600000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-008",
          threadId: "thread-008",
          sender: "Daily Deals",
          senderEmail: "deals@shoppingsite.com",
          subject: "⚡ Flash Sale: Up to 70% off electronics - Today only!",
          snippet: "Don't miss out on our biggest electronics sale of the year! Limited time offers on laptops, tablets, smartphones, and more. Free shipping on orders over $50. Use code TECH70 at checkout. Sale ends tonight at midnight PST. Shop now before items sell out. Featured brands: Apple, Samsung, Sony, LG, and more!",
          timestamp: Date.now() - 432000000,
          labelIds: ["INBOX"],
        },
      ];

      // Return mock data with a flag indicating it's demo mode
      return res.json({ 
        messages: mockMessages, 
        isDemoMode: true,
        scopeError: scopeErrorMessage
      });
    }

    // This should never be reached, but just in case
    res.status(500).json({ error: "Unexpected error" });
  });

  // POST /api/gmail/label - Apply label or action to message
  app.post("/api/gmail/label", async (req, res) => {
    try {
      const parsed = labelMessageSchema.parse(req.body);
      const { messageId, action, corner, emailSubject, emailSender, emailSnippet } = parsed;
      
      // Get current user ID
      const currentUserId = await getUserId(req);
      
      // Record statistics with the actual corner used
      // Trust the corner provided by the client; only try to derive it if not provided
      let actualCorner: string;
      
      if (corner) {
        // Client provided corner - use it directly (most reliable)
        actualCorner = corner;
      } else {
        // Corner not provided - try to derive from preferences or use defaults
        try {
          const preferences = await storage.getUserPreferences(currentUserId);
          if (preferences) {
            // Build reverse map from action to corner
            const actionToCorner: Record<string, string> = {
              [preferences.cornerTopLeft]: 'top-left',
              [preferences.cornerTopRight]: 'top-right',
              [preferences.cornerBottomLeft]: 'bottom-left',
              [preferences.cornerBottomRight]: 'bottom-right',
            };
            actualCorner = actionToCorner[action] || 'unknown';
          } else {
            // Use default mappings if no preferences exist
            const defaultActionToCorner: Record<string, string> = {
              'reply': 'top-left',
              'important': 'top-right',
              'readlater': 'bottom-left',
              'trash': 'bottom-right',
            };
            actualCorner = defaultActionToCorner[action] || 'unknown';
          }
        } catch (prefError) {
          console.error("Error fetching preferences for corner mapping:", prefError);
          // Use default mappings as fallback
          const defaultActionToCorner: Record<string, string> = {
            'reply': 'top-left',
            'important': 'top-right',
            'readlater': 'bottom-left',
            'trash': 'bottom-right',
          };
          actualCorner = defaultActionToCorner[action] || 'unknown';
        }
      }
      
      try {
        await storage.recordSortAction({
          userId: currentUserId,
          messageId,
          action,
          corner: actualCorner,
          emailSubject,
          emailSender,
          emailSnippet,
        });
      } catch (statError) {
        console.error("Error recording statistics:", statError);
        // Continue even if statistics recording fails
      }
      
      // Only apply to Gmail if authenticated
      if (isAuthenticated(req)) {
        try {
          const gmail = await getGmailClient(req);

          switch (action) {
            case "important":
              await gmail.users.messages.modify({
                userId: 'me',
                id: messageId,
                requestBody: { addLabelIds: ['IMPORTANT'] },
              });
              break;

            case "reply":
              const labelsResponse = await gmail.users.labels.list({ userId: 'me' });
              const labels = labelsResponse.data.labels || [];
              let replyLabel = labels.find(l => l.name === 'Reply');
              
              if (!replyLabel) {
                const createResponse = await gmail.users.labels.create({
                  userId: 'me',
                  requestBody: {
                    name: 'Reply',
                    labelListVisibility: 'labelShow',
                    messageListVisibility: 'show',
                  },
                });
                replyLabel = createResponse.data;
              }

              if (replyLabel?.id) {
                await gmail.users.messages.modify({
                  userId: 'me',
                  id: messageId,
                  requestBody: { addLabelIds: [replyLabel.id] },
                });
              }
              break;

            case "readlater":
              const readLaterLabelsResponse = await gmail.users.labels.list({ userId: 'me' });
              const readLaterLabels = readLaterLabelsResponse.data.labels || [];
              let readLaterLabel = readLaterLabels.find(l => l.name === 'Read later');
              
              if (!readLaterLabel) {
                const createResponse = await gmail.users.labels.create({
                  userId: 'me',
                  requestBody: {
                    name: 'Read later',
                    labelListVisibility: 'labelShow',
                    messageListVisibility: 'show',
                  },
                });
                readLaterLabel = createResponse.data;
              }

              if (readLaterLabel?.id) {
                await gmail.users.messages.modify({
                  userId: 'me',
                  id: messageId,
                  requestBody: { addLabelIds: [readLaterLabel.id] },
                });
              }
              break;

            case "trash":
              await gmail.users.messages.trash({
                userId: 'me',
                id: messageId,
              });
              break;
          }

          // Remove from inbox (except for trash which handles it differently)
          if (action !== "trash") {
            await gmail.users.messages.modify({
              userId: 'me',
              id: messageId,
              requestBody: { removeLabelIds: ['INBOX'] },
            });
          }

          console.log(`Successfully labeled message ${messageId} with action: ${action}`);
        } catch (gmailError: any) {
          console.error("Error applying Gmail label:", gmailError);
          // Continue even if Gmail API fails - stats were already recorded
        }
      } else {
        console.log(`Demo mode: Simulating label for message ${messageId} with action: ${action}`);
      }

      res.json({ success: true, action });
    } catch (error: any) {
      console.error("Error labeling message:", error);
      res.status(500).json({ 
        error: "Failed to label message", 
        message: error.message 
      });
    }
  });

  // POST /api/gmail/undo - Undo last action
  app.post("/api/gmail/undo", async (req, res) => {
    try {
      const parsed = undoActionSchema.parse(req.body);
      const { messageId, previousLabelIds } = parsed;
      
      // Only apply to Gmail if authenticated
      if (isAuthenticated(req)) {
        try {
          const gmail = await getGmailClient(req);

          const currentMessage = await gmail.users.messages.get({
            userId: 'me',
            id: messageId,
          });

          const currentLabelIds = currentMessage.data.labelIds || [];

          // Untrash if message is in trash
          if (currentLabelIds.includes('TRASH')) {
            await gmail.users.messages.untrash({
              userId: 'me',
              id: messageId,
            });
          }

          // Add back to inbox if not there
          if (!currentLabelIds.includes('INBOX')) {
            await gmail.users.messages.modify({
              userId: 'me',
              id: messageId,
              requestBody: { addLabelIds: ['INBOX'] },
            });
          }

          // Remove labels that were added by our action
          const labelsToRemove = currentLabelIds.filter(
            label => !previousLabelIds?.includes(label) && 
                     label !== 'INBOX' && 
                     label !== 'UNREAD'
          );

          if (labelsToRemove.length > 0) {
            await gmail.users.messages.modify({
              userId: 'me',
              id: messageId,
              requestBody: { removeLabelIds: labelsToRemove },
            });
          }

          console.log(`Successfully undid action for message ${messageId}`);
        } catch (gmailError: any) {
          console.error("Error undoing Gmail action:", gmailError);
          // Continue even if Gmail API fails
        }
      } else {
        console.log(`Demo mode: Simulating undo for message ${messageId}`);
      }

      res.json({ success: true });
    } catch (error: any) {
      console.error("Error undoing action:", error);
      res.status(500).json({ 
        error: "Failed to undo action", 
        message: error.message 
      });
    }
  });

  // GET /api/preferences - Get user preferences
  app.get("/api/preferences", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const prefs = await storage.getUserPreferences(userId);
      
      // Return default preferences if none exist
      if (!prefs) {
        return res.json({
          cornerTopLeft: "reply",
          cornerTopRight: "important",
          cornerBottomLeft: "readlater",
          cornerBottomRight: "trash",
        });
      }
      
      res.json(prefs);
    } catch (error: any) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ error: "Failed to fetch preferences", message: error.message });
    }
  });

  // POST /api/preferences - Update user preferences
  app.post("/api/preferences", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const parsed = insertUserPreferencesSchema.parse({ ...req.body, userId });
      const prefs = await storage.updateUserPreferences(parsed);
      res.json(prefs);
    } catch (error: any) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ error: "Failed to update preferences", message: error.message });
    }
  });

  // POST /api/statistics - Record a sort action
  app.post("/api/statistics", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const parsed = insertSortingStatisticsSchema.parse({ ...req.body, userId });
      const stat = await storage.recordSortAction(parsed);
      res.json(stat);
    } catch (error: any) {
      console.error("Error recording statistics:", error);
      res.status(500).json({ error: "Failed to record statistics", message: error.message });
    }
  });

  // GET /api/stats - Get sorting statistics (alias for /api/statistics)
  app.get("/api/stats", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      
      const stats = await storage.getSortingStatistics(userId, startDate, endDate);
      res.json(stats);
    } catch (error: any) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ error: "Failed to fetch statistics", message: error.message });
    }
  });

  // GET /api/statistics - Get sorting statistics
  app.get("/api/statistics", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      
      const stats = await storage.getSortingStatistics(userId, startDate, endDate);
      res.json(stats);
    } catch (error: any) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ error: "Failed to fetch statistics", message: error.message });
    }
  });

  // GET /api/statistics/summary - Get statistics summary
  app.get("/api/statistics/summary", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const summary = await storage.getStatisticsSummary(userId);
      res.json(summary);
    } catch (error: any) {
      console.error("Error fetching statistics summary:", error);
      res.status(500).json({ error: "Failed to fetch statistics summary", message: error.message });
    }
  });

  // GET /api/statistics/emails/:action - Get emails sorted to a specific folder/action
  app.get("/api/statistics/emails/:action", async (req, res) => {
    try {
      const userId = await getUserId(req);
      const action = req.params.action;
      
      const stats = await storage.getSortingStatistics(userId);
      const emailsForAction = stats.filter(stat => stat.action === action);
      
      res.json(emailsForAction);
    } catch (error: any) {
      console.error("Error fetching emails by action:", error);
      res.status(500).json({ error: "Failed to fetch emails", message: error.message });
    }
  });

  // GET /api/gmail/labels - Fetch available Gmail labels
  app.get("/api/gmail/labels", async (req, res) => {
    try {
      if (!isAuthenticated(req)) {
        // Return default labels if not authenticated
        return res.json([
          { id: 'important', name: 'Important', type: 'system' },
          { id: 'reply', name: 'Reply', type: 'user' },
          { id: 'unsubscribe', name: 'Unsubscribe', type: 'user' },
          { id: 'trash', name: 'Trash', type: 'system' },
        ]);
      }
      
      const gmail = await getGmailClient(req);
      const labelsResponse = await gmail.users.labels.list({ userId: 'me' });
      const labels = labelsResponse.data.labels || [];
      
      // Filter out system labels and return user-created + important system labels
      const filteredLabels = labels.filter(label => {
        const systemLabels = ['INBOX', 'SPAM', 'TRASH', 'UNREAD', 'STARRED', 'IMPORTANT', 'SENT', 'DRAFT', 'CATEGORY_PERSONAL', 'CATEGORY_SOCIAL', 'CATEGORY_PROMOTIONS', 'CATEGORY_UPDATES', 'CATEGORY_FORUMS'];
        return label.type === 'user' || systemLabels.includes(label.id || '');
      }).map(label => ({
        id: label.id,
        name: label.name,
        type: label.type,
      }));
      
      res.json(filteredLabels);
    } catch (error: any) {
      console.error("Error fetching Gmail labels:", error);
      
      // Return default labels if API fails
      res.json([
        { id: 'important', name: 'Important', type: 'system' },
        { id: 'reply', name: 'Reply', type: 'user' },
        { id: 'unsubscribe', name: 'Unsubscribe', type: 'user' },
        { id: 'trash', name: 'Trash', type: 'system' },
      ]);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
