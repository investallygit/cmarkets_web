import type {
  AccountType,
  BackOfficeDecision,
  CrctStatus,
  IsoDate,
  IsoDateTime,
  MarketSessionStatus,
  MessageDto,
  NewsChannel,
  NewsType,
  PostTradeParty,
  RfqAgreementStatus,
  RfqRequestStatus,
  RfqResponseStatus,
  SvtQuoteStatus,
  SvtApprovalStatus,
  SvtLinkStatus,
} from '@/shared/api/contracts'

/** Server → client messages of the /hubs/market SignalR hub (spec section 10). */
export interface RealtimeEventMap {
  QuoteUpdated: {
    symbol: string
    last: number
    change: number
    changePct: number
    volume: number
    ts: IsoDateTime
  }
  IndexUpdated: { code: string; value: number; changePct: number; ts: IsoDateTime }
  MarketStatusChanged: { status: MarketSessionStatus; nextOpen: IsoDateTime | null }
  /** A news item came out; a FLASH also reaches its followers' alerts (spec section 10). */
  NewsPublished: {
    id: string
    title: string
    type: NewsType
    channel: NewsChannel
    sourceId: string
    securityIds: string[]
    ts: IsoDateTime
  }
  AlertTriggered: { alertId: string; message: string; ts: IsoDateTime }
  /** A data import was published: refresh the affected screens. */
  DataPublished: { importId: string; type: string; date: IsoDate }
  /** BTA or OTA results published by an AUCTION_RESULTS file (sixth version, screen 33). */
  AuctionResultPublished: { auctionIds: string[]; countries: string[] }
  /** A BEAC_POLICY file published or rolled back (sixth version, screen 34): the latest meeting, the next. */
  BeacDecisionPublished: {
    meeting: IsoDate | null
    policyRate: number | null
    nextMeeting: IsoDate | null
  }
  /** An event entered, corrected or removed in CORR, or a CORPORATE_EVENTS file published (screen 32). */
  CalendarEventChanged: { id: string | null; date: IsoDate | null }
  ImportStatusChanged: { importId: string; status: string; errors: number; warnings: number }
  PublicationPublished: { publicationId: string; subjectId: string; analystId: string }
  /** A file of DL prepared in the background is ready, or failed (screen 30, fifth version). */
  ExportReady: { exportId: string; status: string; rows: number; fileName: string | null }
  /** A backtest's job ran: done or failed (screen 39, seventh version); to its author. */
  BacktestCompleted: { backtestId: string; status: string }
  /**
   * The client's balance was topped up or paid, or the Payment Hub told of a transfer (ROADMAP
   * step 84); to its user, in every tab.
   */
  WalletChanged: { balance: number; currency: string }
}

export type RealtimeEventName = keyof RealtimeEventMap
export type RealtimeHandler<E extends RealtimeEventName> = (payload: RealtimeEventMap[E]) => void

/** Server → client messages of the /hubs/chat SignalR hub of the messaging (spec section 10). */
export interface ChatEventMap {
  MessageReceived: { conversationId: string; message: MessageDto }
  /** The message is read again: the payload does not carry it. */
  MessageUpdated: { conversationId: string; messageId: string }
  MessageDeleted: { conversationId: string; messageId: string }
  ReadReceipt: { conversationId: string; userId: string; lastReadMessageId: string }
  /** Sent again while the person types: the "typing…" ends a few seconds after the last one. */
  TypingIndicator: { conversationId: string; userId: string }
  /** Only for the people who show their online status (spec section 15). */
  PresenceChanged: { userId: string; online: boolean }
  ContactRequestReceived: { conversationId: string; fromUserId: string; fromType: AccountType }
  /**
   * Beyond spec section 10 (CMarket.Api): the conversation changed for the user, a request
   * accepted, a member added, taken out or gone, a mute; it is read again.
   */
  ConversationUpdated: { conversationId: string }
}

export type ChatEventName = keyof ChatEventMap
export type ChatHandler<E extends ChatEventName> = (payload: ChatEventMap[E]) => void

/**
 * Server → client messages of the /hubs/rfq SignalR hub of the RFQ (spec section 10): a trader's
 * links to the SVTs (ROADMAP step 43), the trading (step 44) and the SVTs' approvals (step 45),
 * read again on each.
 */
export interface RfqEventMap {
  /** A trader asked the user's bank for a link (TRD). */
  LinkRequested: { linkId: string; svtId: string }
  /** A link of the user's bank changed: confirmed, declined, its limit, removed, expired. */
  LinkChanged: { linkId: string; svtId: string; status: SvtLinkStatus }
  /** One of the user's links changed ("My SVTs"). */
  SvtLinkChanged: { linkId: string; svtId: string; status: SvtLinkStatus }
  /** The server's clock, sent when the connection opens: the countdowns follow it. */
  ServerTime: { at: IsoDateTime }
  /** A request came onto the board (ROADMAP step 44). */
  RfqPublished: { rfqId: string }
  /** A request left the board: confirmed, cancelled or expired. */
  RfqClosed: { rfqId: string; status: RfqRequestStatus }
  /** An answer to a request of the organisation (the requester's side). */
  ResponseReceived: { rfqId: string; responseId: string }
  /** An answer improved, withdrawn or expired. */
  ResponseUpdated: { rfqId: string; responseId: string; status: RfqResponseStatus }
  /** The selection of a request of the organisation has a new version. */
  AllocationChanged: { rfqId: string; version: number }
  /** The requester confirmed the selection: the responders read their outcome. */
  RfqConfirmed: { rfqId: string; status: RfqRequestStatus; agreements: number }
  /** An agreement made at a confirmation, awaiting its SVTs. */
  /** `rfqId` is null on a deal on an SVT's firm quote (screen 45), which no request made. */
  AgreementCreated: { agreementId: string; rfqId: string | null; status: RfqAgreementStatus }
  /**
   * An agreement waits for the user's bank (screen 27, ROADMAP step 45), or its deadline is 15
   * minutes away (`reminder`).
   */
  ApprovalRequested: {
    agreementId: string
    svtId: string
    deadline: IsoDateTime
    reminder: boolean
  }
  /** An SVT decided on an agreement of the user's organisation or bank, or its approval expired. */
  ApprovalDecided: { agreementId: string; svtId: string; status: SvtApprovalStatus }
  /** Both SVTs approved: the agreement is concluded, its ticket e-mailed. */
  AgreementConcluded: { agreementId: string; rfqId: string | null }
  /** An SVT rejected the agreement, or no decision came in time (expired). */
  AgreementRejected: { agreementId: string; rfqId: string | null; status: RfqAgreementStatus }
  /** A completion case of these organisations was written or neutralised (ROADMAP step 62). */
  RfqCompletionChanged: { organizationIds: string[] }
  /** RFQ QTE (screen 45, ROADMAP step 94): a quote posted, amended or expired, withdrawn, dealt on. */
  QuotePosted: { quoteId: string; securityId: string }
  QuoteUpdated: { quoteId: string; securityId: string; status: SvtQuoteStatus }
  QuoteWithdrawn: { quoteId: string; securityId: string }
  QuoteHit: { quoteId: string; securityId: string; status: SvtQuoteStatus }
  /** RFQ PTM (screen 46, ROADMAP step 95): a back office's decision, an instruction, a status. */
  BackOfficeConfirmed: {
    agreementId: string
    party: PostTradeParty
    decision: BackOfficeDecision
  }
  InstructionIssued: { agreementId: string; version: number }
  SettlementUpdated: { agreementId: string; status: CrctStatus }
  /** A CRCT statement imported with breaks, to its organisation (ROADMAP step 96). */
  BreakDetected: { statementId: string; breaks: number }
}

export type RfqEventName = keyof RfqEventMap
export type RfqHandler<E extends RfqEventName> = (payload: RfqEventMap[E]) => void
