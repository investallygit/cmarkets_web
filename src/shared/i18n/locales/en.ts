import account from './en/account.json'
import admin from './en/admin.json'
import analysis from './en/analysis.json'
import auctionMarket from './en/auctionMarket.json'
import beac from './en/beac.json'
import calendar from './en/calendar.json'
import bonds from './en/bonds.json'
import commodities from './en/commodities.json'
import core from './en/core.json'
import forms from './en/forms.json'
import importGuide from './en/importGuide.json'
import importColumns from './en/importColumns.json'
import dataAdmin from './en/dataAdmin.json'
import debt from './en/debt.json'
import deskRoles from './en/deskRoles.json'
import etfs from './en/etfs.json'
import fa from './en/fa.json'
import home from './en/home.json'
import indices from './en/indices.json'
import legal from './en/legal.json'
import downloads from './en/downloads.json'
import liquidity from './en/liquidity.json'
import backtest from './en/backtest.json'
import backups from './en/backups.json'
import macro from './en/macro.json'
import messaging from './en/messaging.json'
import mobileMoney from './en/mobileMoney.json'
import monitoring from './en/monitoring.json'
import network from './en/network.json'
import optimizer from './en/optimizer.json'
import newsAdmin from './en/newsAdmin.json'
import newsStudio from './en/newsStudio.json'
import payments from './en/payments.json'
import portfolio from './en/portfolio.json'
import research from './en/research.json'
import rfq from './en/rfq.json'
import rfqReports from './en/rfqReports.json'
import rfqAgreements from './en/rfqAgreements.json'
import rfqCompletion from './en/rfqCompletion.json'
import rfqCriteria from './en/rfqCriteria.json'
import rfqEntry from './en/rfqEntry.json'
import rfqOrg from './en/rfqOrg.json'
import permissions from './en/permissions.json'
import rfqRules from './en/rfqRules.json'
import rfqQuotes from './en/rfqQuotes.json'
import rfqPostTrade from './en/rfqPostTrade.json'
import rfqReconciliation from './en/rfqReconciliation.json'
import svtCompliance from './en/svtCompliance.json'
import paymentIncidents from './en/paymentIncidents.json'
import subscriptions from './en/subscriptions.json'
import wallet from './en/wallet.json'

/**
 * The English strings, one file per area of the app in ./en: the shell and the shared UI (core),
 * the home page, login and settings (account), the client screens, then the Data admin's and the
 * Admin's. fr.ts has the same files with the same keys; a top-level key lives in one file only.
 */
const en = {
  ...core,
  ...forms,
  ...home,
  ...legal,
  ...account,
  ...monitoring,
  ...auctionMarket,
  ...beac,
  ...calendar,
  ...debt,
  ...indices,
  ...downloads,
  ...analysis,
  ...bonds,
  ...etfs,
  ...fa,
  ...liquidity,
  ...backtest,
  ...macro,
  ...commodities,
  ...portfolio,
  ...optimizer,
  ...research,
  ...rfq,
  ...rfqReports,
  ...rfqAgreements,
  ...rfqCompletion,
  ...rfqCriteria,
  ...rfqEntry,
  ...rfqOrg,
  ...rfqRules,
  ...rfqQuotes,
  ...rfqPostTrade,
  ...rfqReconciliation,
  ...svtCompliance,
  ...paymentIncidents,
  ...deskRoles,
  ...permissions,
  ...network,
  ...newsStudio,
  ...newsAdmin,
  ...payments,
  ...messaging,
  ...mobileMoney,
  ...wallet,
  ...dataAdmin,
  ...importGuide,
  ...importColumns,
  ...admin,
  ...backups,
  ...subscriptions,
}

export default en
