import type { Express } from "express";
import { createServer, type Server } from "http";
import { getUncachableGmailClient, getHeader } from "./gmail";
import { labelMessageSchema, undoActionSchema, type GmailMessage } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/gmail/status - Check Gmail connection status
  app.get("/api/gmail/status", async (req, res) => {
    try {
      await getUncachableGmailClient();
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
      // Try real Gmail API first
      const gmail = await getUncachableGmailClient();
      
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

            const gmailMessage: GmailMessage = {
              id: detail.data.id!,
              threadId: detail.data.threadId!,
              sender: senderName || senderEmail,
              senderEmail: senderEmail,
              subject: subject || '(No Subject)',
              snippet: detail.data.snippet || '',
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
          timestamp: Date.now() - 3600000,
          labelIds: ["INBOX", "UNREAD"],
        },
        {
          id: "msg-002",
          threadId: "thread-002",
          sender: "LinkedIn",
          senderEmail: "notifications@linkedin.com",
          subject: "You have 5 new connection requests",
          snippet: "People are checking out your profile! You have pending connection requests from Alex Chen, Marketing Director at InnovateTech, Maria Garcia, Senior Designer at CreativeStudio, and 3 others. Connect now to expand your professional network...",
          timestamp: Date.now() - 7200000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-003",
          threadId: "thread-003",
          sender: "GitHub",
          senderEmail: "noreply@github.com",
          subject: "[replit/agent] New issue: Feature request for dark mode",
          snippet: "A new issue was opened in replit/agent by user @darkmode_fan. Issue #1234: Feature request for dark mode. Description: It would be great to have a dark mode option for better viewing in low-light conditions. This has been requested by multiple users...",
          timestamp: Date.now() - 10800000,
          labelIds: ["INBOX", "IMPORTANT"],
        },
        {
          id: "msg-004",
          threadId: "thread-004",
          sender: "TechWeekly Newsletter",
          senderEmail: "newsletter@techweekly.com",
          subject: "🚀 This Week in Tech: AI Breakthroughs and More",
          snippet: "Welcome to your weekly tech digest! Top stories this week: 1) New AI model achieves human-level performance on complex reasoning tasks, 2) Major cloud provider announces 40% price reduction, 3) Open source project reaches 100k stars...",
          timestamp: Date.now() - 86400000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-005",
          threadId: "thread-005",
          sender: "Amazon Web Services",
          senderEmail: "billing@aws.amazon.com",
          subject: "Your AWS billing alert for November",
          snippet: "Your AWS usage has reached 80% of your budgeted amount for November. Current charges: $1,234.56. Primary services: EC2 ($567.89), S3 ($345.67), Lambda ($123.45). Review your usage dashboard for detailed breakdown...",
          timestamp: Date.now() - 172800000,
          labelIds: ["INBOX", "IMPORTANT"],
        },
        {
          id: "msg-006",
          threadId: "thread-006",
          sender: "Marcus Williams",
          senderEmail: "marcus.w@designstudio.io",
          subject: "Re: Project timeline discussion",
          snippet: "Thanks for the update! I agree with pushing the deadline by a week to ensure quality. Let's schedule a call tomorrow at 2 PM to discuss the updated mockups. I've attached the revised designs incorporating the feedback from last week's meeting...",
          timestamp: Date.now() - 259200000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-007",
          threadId: "thread-007",
          sender: "Zoom",
          senderEmail: "no-reply@zoom.us",
          subject: "Meeting recording is now available",
          snippet: "The recording for 'All Hands Meeting - November 2024' is now ready to view. Duration: 1 hour 23 minutes. The transcript and chat history are also available. Access the recording from your Zoom dashboard or click the link below...",
          timestamp: Date.now() - 345600000,
          labelIds: ["INBOX"],
        },
        {
          id: "msg-008",
          threadId: "thread-008",
          sender: "Daily Deals",
          senderEmail: "deals@shoppingsite.com",
          subject: "⚡ Flash Sale: Up to 70% off electronics - Today only!",
          snippet: "Don't miss out on our biggest electronics sale of the year! Limited time offers on laptops, tablets, smartphones, and more. Free shipping on orders over $50. Use code TECH70 at checkout. Sale ends tonight at midnight PST. Shop now before items sell out...",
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
      const { messageId, action } = parsed;
      
      // For demonstration with mock data, just log the action
      console.log(`Labeling message ${messageId} with action: ${action}`);
      
      /* Real implementation when proper Gmail scopes are available:
      const gmail = await getUncachableGmailClient();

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

        case "unsubscribe":
          const unsubLabelsResponse = await gmail.users.labels.list({ userId: 'me' });
          const unsubLabels = unsubLabelsResponse.data.labels || [];
          let unsubscribeLabel = unsubLabels.find(l => l.name === 'Unsubscribe');
          
          if (!unsubscribeLabel) {
            const createResponse = await gmail.users.labels.create({
              userId: 'me',
              requestBody: {
                name: 'Unsubscribe',
                labelListVisibility: 'labelShow',
                messageListVisibility: 'show',
              },
            });
            unsubscribeLabel = createResponse.data;
          }

          if (unsubscribeLabel?.id) {
            await gmail.users.messages.modify({
              userId: 'me',
              id: messageId,
              requestBody: { addLabelIds: [unsubscribeLabel.id] },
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

      if (action !== "trash") {
        await gmail.users.messages.modify({
          userId: 'me',
          id: messageId,
          requestBody: { removeLabelIds: ['INBOX'] },
        });
      }
      */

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
      
      // For demonstration with mock data, just log the action
      console.log(`Undoing action for message ${messageId}`);
      
      /* Real implementation when proper Gmail scopes are available:
      const gmail = await getUncachableGmailClient();

      const currentMessage = await gmail.users.messages.get({
        userId: 'me',
        id: messageId,
      });

      const currentLabelIds = currentMessage.data.labelIds || [];

      if (currentLabelIds.includes('TRASH')) {
        await gmail.users.messages.untrash({
          userId: 'me',
          id: messageId,
        });
      }

      if (!currentLabelIds.includes('INBOX')) {
        await gmail.users.messages.modify({
          userId: 'me',
          id: messageId,
          requestBody: { addLabelIds: ['INBOX'] },
        });
      }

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
      */

      res.json({ success: true });
    } catch (error: any) {
      console.error("Error undoing action:", error);
      res.status(500).json({ 
        error: "Failed to undo action", 
        message: error.message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
