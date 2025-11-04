```mermaid
erDiagram

        UserRole {
            ADMIN ADMIN
EDITOR EDITOR
VIEWER VIEWER
        }
    


        ContactStatus {
            ACTIVE ACTIVE
ARCHIVED ARCHIVED
BLOCKED BLOCKED
        }
    


        MessageChannel {
            SMS SMS
WHATSAPP WHATSAPP
EMAIL EMAIL
TWITTER TWITTER
FACEBOOK FACEBOOK
VOICE VOICE
        }
    


        MessageDirection {
            INBOUND INBOUND
OUTBOUND OUTBOUND
        }
    


        MessageStatus {
            PENDING PENDING
SENT SENT
DELIVERED DELIVERED
READ READ
FAILED FAILED
QUEUED QUEUED
        }
    


        ScheduledMessageStatus {
            PENDING PENDING
SENT SENT
FAILED FAILED
CANCELLED CANCELLED
        }
    


        ActivityType {
            MESSAGE_SENT MESSAGE_SENT
MESSAGE_RECEIVED MESSAGE_RECEIVED
CONTACT_CREATED CONTACT_CREATED
CONTACT_UPDATED CONTACT_UPDATED
NOTE_ADDED NOTE_ADDED
USER_LOGIN USER_LOGIN
SETTINGS_CHANGED SETTINGS_CHANGED
        }
    
  "User" {
    String id "🗝️"
    String email 
    String name "❓"
    Boolean emailVerified 
    String image "❓"
    DateTime createdAt 
    DateTime updatedAt 
    String password "❓"
    String googleId "❓"
    String avatar "❓"
    UserRole role 
    }
  

  "Contact" {
    String id "🗝️"
    String name "❓"
    String email "❓"
    String phone "❓"
    String whatsapp "❓"
    String twitterHandle "❓"
    String facebookId "❓"
    String avatar "❓"
    String tags 
    Json customFields "❓"
    ContactStatus status 
    DateTime lastContactedAt "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Message" {
    String id "🗝️"
    String body 
    String subject "❓"
    String mediaUrls 
    MessageChannel channel 
    MessageDirection direction 
    MessageStatus status 
    String fromNumber "❓"
    String toNumber "❓"
    String threadId "❓"
    String externalId "❓"
    String errorCode "❓"
    String errorMessage "❓"
    Json metadata "❓"
    DateTime sentAt "❓"
    DateTime deliveredAt "❓"
    DateTime readAt "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "ScheduledMessage" {
    String id "🗝️"
    String body 
    String subject "❓"
    String mediaUrls 
    MessageChannel channel 
    DateTime scheduledFor 
    ScheduledMessageStatus status 
    String templateName "❓"
    Boolean isRecurring 
    String recurringPattern "❓"
    String messageId "❓"
    String errorMessage "❓"
    DateTime createdAt 
    DateTime updatedAt 
    DateTime sentAt "❓"
    }
  

  "Note" {
    String id "🗝️"
    String content 
    Boolean isPrivate 
    String encryptedContent "❓"
    String allowedRoles 
    String mentions 
    DateTime lastEditedAt "❓"
    String lastEditedBy "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Analytics" {
    String id "🗝️"
    DateTime date 
    MessageChannel channel 
    Int messagesSent 
    Int messagesReceived 
    Int messagesDelivered 
    Int messagesFailed 
    Float avgResponseTime "❓"
    Float responseRate "❓"
    Int conversions 
    Json metadata "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "ActivityLog" {
    String id "🗝️"
    ActivityType type 
    String description 
    Json metadata "❓"
    String ipAddress "❓"
    String userAgent "❓"
    DateTime createdAt 
    }
  

  "Session" {
    String id "🗝️"
    String userId 
    DateTime expiresAt 
    String token 
    String ipAddress "❓"
    String userAgent "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Account" {
    String id "🗝️"
    String userId 
    String accountId 
    String providerId 
    String accessToken "❓"
    String refreshToken "❓"
    String idToken "❓"
    DateTime expiresAt "❓"
    DateTime accessTokenExpiresAt "❓"
    String scope "❓"
    String password "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Verification" {
    String id "🗝️"
    String identifier 
    String value 
    DateTime expiresAt 
    DateTime createdAt 
    DateTime updatedAt 
    }
  
    "User" o|--|| "UserRole" : "enum:role"
    "User" o{--}o "Contact" : ""
    "User" o{--}o "Message" : ""
    "User" o{--}o "Note" : ""
    "User" o{--}o "ScheduledMessage" : ""
    "User" o{--}o "ActivityLog" : ""
    "Contact" o|--|| "ContactStatus" : "enum:status"
    "Contact" o|--|| "User" : "owner"
    "Contact" o{--}o "Message" : ""
    "Contact" o{--}o "Note" : ""
    "Contact" o{--}o "ScheduledMessage" : ""
    "Message" o|--|| "MessageChannel" : "enum:channel"
    "Message" o|--|| "MessageDirection" : "enum:direction"
    "Message" o|--|| "MessageStatus" : "enum:status"
    "Message" o|--|| "Contact" : "contact"
    "Message" o|--|o "User" : "sender"
    "ScheduledMessage" o|--|| "MessageChannel" : "enum:channel"
    "ScheduledMessage" o|--|| "Contact" : "contact"
    "ScheduledMessage" o|--|| "ScheduledMessageStatus" : "enum:status"
    "ScheduledMessage" o|--|| "User" : "createdBy"
    "Note" o|--|| "Contact" : "contact"
    "Note" o|--|| "User" : "author"
    "Note" o|--|o "Note" : "parent"
    "Analytics" o|--|| "MessageChannel" : "enum:channel"
    "ActivityLog" o|--|| "ActivityType" : "enum:type"
    "ActivityLog" o|--|o "User" : "user"
```
