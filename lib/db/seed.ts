import * as Crypto from 'expo-crypto';
import { getDb } from './client';
import { encryptField } from './crypto';

// Fictional business used throughout the demo: "Adunni Gold Exchange", Lagos.
// All names, amounts and events below are invented for demonstration only.

const daysAgo = (n: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

const uuid = () => Crypto.randomUUID();

export async function isSeeded(): Promise<boolean> {
  const db = await getDb();
  const row = await db.getFirstAsync("SELECT value FROM meta WHERE key = 'seeded'");
  return !!row;
}

export async function seed(): Promise<void> {
  const db = await getDb();
  if (await isSeeded()) return;

  await db.withTransactionAsync(async () => {
    // ---- Users -------------------------------------------------------
    const owner = { id: uuid(), name: 'Tunde Adebayo', phone: '08031110001', email: 'tunde@adunnigold.ng', role: 'owner', pin: '1111' };
    const manager = { id: uuid(), name: 'Ngozi Chukwu', phone: '08031110002', email: 'ngozi@adunnigold.ng', role: 'manager', pin: '2222' };
    const staff1 = { id: uuid(), name: 'Ibrahim Musa', phone: '08031110003', email: 'ibrahim@adunnigold.ng', role: 'staff', pin: '3333' };
    const staff2 = { id: uuid(), name: 'Blessing Okafor', phone: '08031110004', email: 'blessing@adunnigold.ng', role: 'staff', pin: '4444' };
    const auditor = { id: uuid(), name: 'Femi Alabi', phone: '08031110005', email: 'femi@adunnigold.ng', role: 'auditor', pin: '5555' };
    const users = [owner, manager, staff1, staff2, auditor];

    for (const u of users) {
      await db.runAsync(
        'INSERT INTO users (id, name, phone, email, role, pin, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [u.id, u.name, u.phone, u.email, u.role, u.pin, 'active', daysAgo(190)]
      );
    }

    // ---- Devices -------------------------------------------------------
    const devices: Record<string, string> = {};
    const deviceSpecs: [typeof owner, string, string][] = [
      [owner, "Tunde's iPhone 15 Pro", 'ios'],
      [manager, "Ngozi's Galaxy S23", 'android'],
      [staff1, "Ibrahim's Tecno Camon", 'android'],
      [staff2, "Blessing's Infinix Note", 'android'],
      [auditor, "Femi's iPad", 'ios'],
    ];
    for (const [u, name, platform] of deviceSpecs) {
      const id = uuid();
      devices[u.id] = id;
      await db.runAsync(
        'INSERT INTO devices (id, user_id, device_name, platform, last_seen_at, trusted) VALUES (?, ?, ?, ?, ?, ?)',
        [id, u.id, name, platform, daysAgo(0), 1]
      );
    }
    // An extra, untrusted device — the kind that should trigger a "new device" alert.
    const staff1SecondDevice = uuid();
    await db.runAsync(
      'INSERT INTO devices (id, user_id, device_name, platform, last_seen_at, trusted) VALUES (?, ?, ?, ?, ?, ?)',
      [staff1SecondDevice, staff1.id, 'Unknown Android Device', 'android', daysAgo(1), 0]
    );

    // ---- Customers -------------------------------------------------------
    const customers = [
      { id: uuid(), name: 'Chidinma Okoro', phone: '08031234567', idNote: 'NIN verified', createdBy: staff1.id },
      { id: uuid(), name: 'Kano Bullion Partners', phone: '08052223344', idNote: 'Registered supplier, CAC RC 884213', createdBy: manager.id },
      { id: uuid(), name: 'Alhaji Sule Bello', phone: '08099887766', idNote: 'Artisanal gold supplier, Zamfara route', createdBy: staff1.id },
      { id: uuid(), name: 'Precious Metals NG Ltd', phone: '07011122233', idNote: 'Corporate buyer, invoices required', createdBy: manager.id },
      { id: uuid(), name: 'Emeka Nwosu', phone: '08145556677', idNote: '', createdBy: staff2.id },
      { id: uuid(), name: 'Fatima Yusuf', phone: '09033445566', idNote: 'Repeat customer since 2024', createdBy: staff2.id },
      { id: uuid(), name: 'Obiora Trading Co', phone: '08167788990', idNote: 'Wholesale, pays via bank transfer only', createdBy: manager.id },
      { id: uuid(), name: 'Grace Adeyemi', phone: '08123344556', idNote: 'VIP — verify by video call before large deals', createdBy: owner.id },
    ];
    for (const c of customers) {
      await db.runAsync(
        'INSERT INTO customers (id, name, phone, id_note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [c.id, c.name, c.phone, await encryptField(c.idNote), c.createdBy, daysAgo(120)]
      );
    }
    const [cChidinma, cKano, cSule, cPrecious, cEmeka, cFatima, cObiora, cGrace] = customers;

    // ---- Inventory -------------------------------------------------------
    // Illustrative pricing only (~NGN 118k/g buy, ~132k/g sell for 24K bars).
    type Item = {
      id: string; type: 'bar' | 'dust' | 'jewelry' | 'consignment'; label: string;
      weightG: number; purity: string; source: string; status: 'in_stock' | 'sold' | 'transferred' | 'locked';
      custodian: string; valueNgn: number; createdBy: string;
    };
    const items: Item[] = [
      { id: uuid(), type: 'bar', label: 'GB-1001 · 1kg Cast Bar', weightG: 1000, purity: '24K / 999.9', source: 'Kano Bullion Partners', status: 'in_stock', custodian: owner.id, valueNgn: 127_000_000, createdBy: owner.id },
      { id: uuid(), type: 'bar', label: 'GB-1002 · 500g Cast Bar', weightG: 500, purity: '24K / 999.9', source: 'Kano Bullion Partners', status: 'in_stock', custodian: manager.id, valueNgn: 63_500_000, createdBy: manager.id },
      { id: uuid(), type: 'bar', label: 'GB-1003 · 250g Bar', weightG: 250, purity: '22K / 916', source: 'Refinery purchase', status: 'in_stock', custodian: manager.id, valueNgn: 29_000_000, createdBy: manager.id },
      { id: uuid(), type: 'bar', label: 'GB-1004 · 100g Bar', weightG: 100, purity: '24K / 999.9', source: 'Refinery purchase', status: 'sold', custodian: staff1.id, valueNgn: 13_200_000, createdBy: staff1.id },
      { id: uuid(), type: 'bar', label: 'GB-1005 · 50g Bar', weightG: 50, purity: '24K / 999.9', source: 'Alhaji Sule Bello', status: 'locked', custodian: owner.id, valueNgn: 6_350_000, createdBy: staff1.id },
      { id: uuid(), type: 'dust', label: 'GD-2001 · Raw Gold Dust Lot A', weightG: 45, purity: '~90% (unrefined)', source: 'Alhaji Sule Bello', status: 'in_stock', custodian: staff1.id, valueNgn: 4_500_000, createdBy: staff1.id },
      { id: uuid(), type: 'dust', label: 'GD-2002 · Raw Gold Dust Lot B', weightG: 120, purity: '~91% (unrefined)', source: 'Alhaji Sule Bello', status: 'in_stock', custodian: staff2.id, valueNgn: 12_000_000, createdBy: staff2.id },
      { id: uuid(), type: 'dust', label: 'GD-2003 · Raw Gold Dust Lot C', weightG: 15, purity: '~88% (unrefined)', source: 'Walk-in supplier', status: 'in_stock', custodian: staff1.id, valueNgn: 1_400_000, createdBy: staff1.id },
      { id: uuid(), type: 'jewelry', label: 'GJ-3001 · 18K Necklace', weightG: 35, purity: '18K / 750', source: 'Customer consignment', status: 'in_stock', custodian: manager.id, valueNgn: 3_800_000, createdBy: manager.id },
      { id: uuid(), type: 'jewelry', label: 'GJ-3002 · 21K Bangle', weightG: 18, purity: '21K / 875', source: 'Buy-back', status: 'sold', custodian: staff2.id, valueNgn: 2_610_000, createdBy: staff2.id },
      { id: uuid(), type: 'jewelry', label: 'GJ-3003 · 18K Bridal Set', weightG: 60, purity: '18K / 750', source: 'Buy-back', status: 'in_stock', custodian: manager.id, valueNgn: 6_900_000, createdBy: manager.id },
      { id: uuid(), type: 'jewelry', label: 'GJ-3004 · 916 Earring Set', weightG: 22, purity: '916', source: 'Buy-back', status: 'sold', custodian: staff2.id, valueNgn: 3_080_000, createdBy: staff2.id },
      { id: uuid(), type: 'consignment', label: 'GC-4001 · 200g Consignment Bar', weightG: 200, purity: '24K / 999.9', source: 'Kano Bullion Partners (consignment)', status: 'in_stock', custodian: manager.id, valueNgn: 25_400_000, createdBy: manager.id },
      { id: uuid(), type: 'consignment', label: 'GC-4002 · Jewelry Lot (appraisal)', weightG: 80, purity: 'Mixed 18K/21K', source: 'Precious Metals NG Ltd (consignment)', status: 'transferred', custodian: manager.id, valueNgn: 9_200_000, createdBy: staff2.id },
    ];
    for (const it of items) {
      await db.runAsync(
        `INSERT INTO inventory_items (id, type, label, weight_g, purity, source, status, current_custodian_id, value_ngn, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [it.id, it.type, it.label, it.weightG, it.purity, it.source, it.status, it.custodian, it.valueNgn, it.createdBy, daysAgo(60), daysAgo(2)]
      );
    }
    const [iGB1001, iGB1002, iGB1003, iGB1004, iGB1005, iGD2001, iGD2002, iGD2003, iGJ3001, iGJ3002, iGJ3003, iGJ3004, iGC4001, iGC4002] = items;

    // ---- Transactions + cash ledger + approvals -------------------------------------------------------
    const tx: any[] = [];
    const cash: any[] = [];
    const approvals: any[] = [];

    function addCompletedTx(spec: {
      type: 'buy' | 'sell' | 'transfer'; item: Item; counterparty: string | null; transferTo?: string | null; amountNgn: number; weightG: number;
      paymentMethod: string; initiatedBy: string; approvedBy: string | null; note: string; createdAt: string; needsApproval?: boolean;
    }) {
      const id = uuid();
      const decidedAt = spec.createdAt;
      tx.push({
        id, type: spec.type, item_id: spec.item.id, counterparty_customer_id: spec.counterparty, transfer_to_user_id: spec.transferTo ?? null,
        amount_ngn: spec.amountNgn, weight_g: spec.weightG, payment_method: spec.paymentMethod,
        initiated_by: spec.initiatedBy, approved_by: spec.approvedBy, status: 'completed', note: spec.note,
        created_at: spec.createdAt, decided_at: spec.needsApproval ? decidedAt : spec.createdAt,
      });
      if (spec.amountNgn > 0) {
        cash.push({ id: uuid(), transaction_id: id, direction: spec.type === 'sell' ? 'in' : 'out', amount_ngn: spec.amountNgn, method: spec.paymentMethod, created_at: spec.createdAt });
      }
      if (spec.needsApproval) {
        approvals.push({ id: uuid(), transaction_id: id, requested_by: spec.initiatedBy, approver_id: spec.approvedBy, status: 'approved', note: 'Reviewed against source documentation.', created_at: spec.createdAt, decided_at: decidedAt });
      }
      return id;
    }

    function addPendingTx(spec: {
      type: 'buy' | 'sell' | 'transfer'; item: Item; counterparty: string | null; amountNgn: number; weightG: number;
      paymentMethod: string; initiatedBy: string; note: string; createdAt: string;
    }) {
      const id = uuid();
      tx.push({
        id, type: spec.type, item_id: spec.item.id, counterparty_customer_id: spec.counterparty,
        amount_ngn: spec.amountNgn, weight_g: spec.weightG, payment_method: spec.paymentMethod,
        initiated_by: spec.initiatedBy, approved_by: null, status: 'pending', note: spec.note,
        created_at: spec.createdAt, decided_at: null,
      });
      approvals.push({ id: uuid(), transaction_id: id, requested_by: spec.initiatedBy, approver_id: null, status: 'pending', note: '', created_at: spec.createdAt, decided_at: null });
      return id;
    }

    function addRejectedTx(spec: {
      type: 'buy' | 'sell' | 'transfer'; item: Item; counterparty: string | null; amountNgn: number; weightG: number;
      paymentMethod: string; initiatedBy: string; rejectedBy: string; note: string; createdAt: string; decidedAt: string;
    }) {
      const id = uuid();
      tx.push({
        id, type: spec.type, item_id: spec.item.id, counterparty_customer_id: spec.counterparty,
        amount_ngn: spec.amountNgn, weight_g: spec.weightG, payment_method: spec.paymentMethod,
        initiated_by: spec.initiatedBy, approved_by: spec.rejectedBy, status: 'rejected', note: spec.note,
        created_at: spec.createdAt, decided_at: spec.decidedAt,
      });
      approvals.push({ id: uuid(), transaction_id: id, requested_by: spec.initiatedBy, approver_id: spec.rejectedBy, status: 'rejected', note: 'Amount inconsistent with quoted market rate — declined pending review.', created_at: spec.createdAt, decided_at: spec.decidedAt });
      return id;
    }

    // Owner-initiated large buys never need approval (owner is the top of the chain).
    addCompletedTx({ type: 'buy', item: iGB1001, counterparty: cKano.id, amountNgn: 118_000_000, weightG: 1000, paymentMethod: 'Bank transfer', initiatedBy: owner.id, approvedBy: null, note: 'Bulk purchase, 1kg cast bar.', createdAt: daysAgo(58) });
    addCompletedTx({ type: 'buy', item: iGB1002, counterparty: cKano.id, amountNgn: 59_000_000, weightG: 500, paymentMethod: 'Bank transfer', initiatedBy: manager.id, approvedBy: owner.id, note: 'Restock, verified against supplier invoice.', createdAt: daysAgo(55), needsApproval: true });
    addCompletedTx({ type: 'buy', item: iGB1003, counterparty: null, amountNgn: 27_500_000, weightG: 250, paymentMethod: 'Bank transfer', initiatedBy: manager.id, approvedBy: owner.id, note: 'Refinery purchase.', createdAt: daysAgo(50), needsApproval: true });
    addCompletedTx({ type: 'buy', item: iGD2001, counterparty: cSule.id, amountNgn: 4_200_000, weightG: 45, paymentMethod: 'Cash', initiatedBy: staff1.id, approvedBy: manager.id, note: 'Artisanal dust, weighed and assayed on-site.', createdAt: daysAgo(40), needsApproval: true });
    addCompletedTx({ type: 'buy', item: iGD2002, counterparty: cSule.id, amountNgn: 11_200_000, weightG: 120, paymentMethod: 'Bank transfer', initiatedBy: staff2.id, approvedBy: manager.id, note: '', createdAt: daysAgo(38), needsApproval: true });

    addCompletedTx({ type: 'sell', item: iGB1004, counterparty: cGrace.id, amountNgn: 13_200_000, weightG: 100, paymentMethod: 'Bank transfer', initiatedBy: staff1.id, approvedBy: owner.id, note: 'VIP customer, video-call verified.', createdAt: daysAgo(20), needsApproval: true });
    addCompletedTx({ type: 'sell', item: iGJ3002, counterparty: cChidinma.id, amountNgn: 2_610_000, weightG: 18, paymentMethod: 'POS', initiatedBy: staff2.id, approvedBy: manager.id, note: '', createdAt: daysAgo(15), needsApproval: true });
    addCompletedTx({ type: 'sell', item: iGJ3004, counterparty: cFatima.id, amountNgn: 3_080_000, weightG: 22, paymentMethod: 'Bank transfer', initiatedBy: staff2.id, approvedBy: manager.id, note: 'Repeat customer.', createdAt: daysAgo(9), needsApproval: true });

    addCompletedTx({ type: 'transfer', item: iGC4002, counterparty: null, transferTo: manager.id, amountNgn: 0, weightG: 80, paymentMethod: 'N/A', initiatedBy: staff2.id, approvedBy: null, note: 'Moved to manager custody for appraisal.', createdAt: daysAgo(6) });
    addCompletedTx({ type: 'transfer', item: iGD2001, counterparty: null, transferTo: staff1.id, amountNgn: 0, weightG: 45, paymentMethod: 'N/A', initiatedBy: manager.id, approvedBy: null, note: 'Returned to Ibrahim for retail counter.', createdAt: daysAgo(3) });

    // A few smaller, everyday completed deals under the approval threshold.
    addCompletedTx({ type: 'sell', item: iGJ3001, counterparty: cEmeka.id, amountNgn: 1_450_000, weightG: 12, paymentMethod: 'Cash', initiatedBy: staff1.id, approvedBy: null, note: 'Partial lot sale — remaining necklace weight adjusted.', createdAt: daysAgo(12) });
    addCompletedTx({ type: 'sell', item: iGJ3003, counterparty: cObiora.id, amountNgn: 1_800_000, weightG: 15, paymentMethod: 'Bank transfer', initiatedBy: staff2.id, approvedBy: null, note: 'Sample piece from bridal set.', createdAt: daysAgo(7) });

    // Pending — sitting in the approvals queue right now.
    addPendingTx({ type: 'sell', item: iGC4001, counterparty: cPrecious.id, amountNgn: 26_000_000, weightG: 200, paymentMethod: 'Bank transfer', initiatedBy: staff1.id, note: 'Wholesale buyer, awaiting owner sign-off before releasing consignment stock.', createdAt: daysAgo(0, 9) });
    addPendingTx({ type: 'buy', item: iGD2003, counterparty: cSule.id, amountNgn: 3_600_000, weightG: 30, paymentMethod: 'Cash', initiatedBy: staff2.id, note: 'New dust lot offered — price above usual range, flagged for review.', createdAt: daysAgo(0, 14) });

    // Rejected — owner declined an inflated quote.
    addRejectedTx({ type: 'buy', item: iGD2003, counterparty: cSule.id, amountNgn: 5_100_000, weightG: 15, paymentMethod: 'Cash', initiatedBy: staff1.id, rejectedBy: owner.id, note: 'Quoted rate ~40% above market — declined.', createdAt: daysAgo(35), decidedAt: daysAgo(35, 16) });

    for (const t of tx) {
      await db.runAsync(
        `INSERT INTO transactions (id, type, item_id, counterparty_customer_id, transfer_to_user_id, amount_ngn, weight_g, payment_method, initiated_by, approved_by, status, note, created_at, decided_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [t.id, t.type, t.item_id, t.counterparty_customer_id, t.transfer_to_user_id ?? null, t.amount_ngn, t.weight_g, t.payment_method, t.initiated_by, t.approved_by, t.status, await encryptField(t.note), t.created_at, t.decided_at]
      );
    }
    for (const c of cash) {
      await db.runAsync(
        'INSERT INTO cash_ledger (id, transaction_id, direction, amount_ngn, method, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [c.id, c.transaction_id, c.direction, c.amount_ngn, c.method, c.created_at]
      );
    }
    for (const a of approvals) {
      await db.runAsync(
        'INSERT INTO approvals (id, transaction_id, requested_by, approver_id, status, note, created_at, decided_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [a.id, a.transaction_id, a.requested_by, a.approver_id, a.status, a.note, a.created_at, a.decided_at]
      );
    }

    // ---- Alerts -------------------------------------------------------
    const pendingHighValue = tx.find((t) => t.status === 'pending' && t.amount_ngn >= 20_000_000);
    const pendingReview = tx.find((t) => t.status === 'pending' && t.note.includes('flagged'));
    const alerts = [
      { id: uuid(), type: 'approval_required', severity: 'high', message: `${staff1.name} requested a sale of NGN 26,000,000 — above the approval threshold.`, related_entity_id: pendingHighValue?.id ?? null, resolved: 0, created_at: daysAgo(0, 9) },
      { id: uuid(), type: 'approval_required', severity: 'medium', message: `${staff2.name} flagged a dust purchase priced above the usual range.`, related_entity_id: pendingReview?.id ?? null, resolved: 0, created_at: daysAgo(0, 14) },
      { id: uuid(), type: 'low_stock', severity: 'medium', message: 'Gold dust Lot C is down to 15g — below the 20g reorder threshold.', related_entity_id: iGD2003.id, resolved: 0, created_at: daysAgo(1) },
      { id: uuid(), type: 'new_device', severity: 'high', message: `Login from an unrecognized device on ${staff1.name}'s account.`, related_entity_id: staff1.id, resolved: 0, created_at: daysAgo(1) },
      { id: uuid(), type: 'failed_login', severity: 'medium', message: `3 failed PIN attempts on ${staff1.name}'s account before a successful login.`, related_entity_id: staff1.id, resolved: 1, created_at: daysAgo(4) },
      { id: uuid(), type: 'item_locked', severity: 'high', message: 'GB-1005 (50g bar) locked by the owner pending dispute resolution with the source supplier.', related_entity_id: iGB1005.id, resolved: 0, created_at: daysAgo(2) },
      { id: uuid(), type: 'reconciliation', severity: 'low', message: 'Weekly reconciliation completed with no variance.', related_entity_id: null, resolved: 1, created_at: daysAgo(7) },
    ];
    for (const a of alerts) {
      await db.runAsync(
        'INSERT INTO alerts (id, type, severity, message, related_entity_id, resolved, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [a.id, a.type, a.severity, a.message, a.related_entity_id ?? null, a.resolved, a.created_at]
      );
    }

    // ---- Item status fix-ups (locked item shouldn't look untouched) -------------------------------------------------------
    await db.runAsync('UPDATE inventory_items SET updated_at = ? WHERE id = ?', [daysAgo(2), iGB1005.id]);

    // ---- Audit log -------------------------------------------------------
    const auditRows: any[] = [];
    function audit(actor: typeof owner, deviceName: string, action: string, entityType: string, entityId: string, createdAt: string, before?: any, after?: any) {
      auditRows.push({
        id: uuid(), actor_id: actor.id, actor_name: actor.name, actor_role: actor.role, action, entity_type: entityType, entity_id: entityId,
        before_json: before ? JSON.stringify(before) : null, after_json: after ? JSON.stringify(after) : null, device_name: deviceName, created_at: createdAt,
      });
    }

    audit(owner, "Tunde's iPhone 15 Pro", 'login', 'session', owner.id, daysAgo(58, 8));
    audit(owner, "Tunde's iPhone 15 Pro", 'create_transaction_buy', 'transaction', tx[0].id, daysAgo(58));
    audit(manager, "Ngozi's Galaxy S23", 'login', 'session', manager.id, daysAgo(55, 8));
    audit(manager, "Ngozi's Galaxy S23", 'create_transaction_buy', 'transaction', tx[1].id, daysAgo(55));
    audit(owner, "Tunde's iPhone 15 Pro", 'approve_transaction', 'transaction', tx[1].id, daysAgo(55));
    audit(manager, "Ngozi's Galaxy S23", 'create_transaction_buy', 'transaction', tx[2].id, daysAgo(50));
    audit(owner, "Tunde's iPhone 15 Pro", 'approve_transaction', 'transaction', tx[2].id, daysAgo(50));
    audit(staff1, "Ibrahim's Tecno Camon", 'login', 'session', staff1.id, daysAgo(40, 9));
    audit(staff1, "Ibrahim's Tecno Camon", 'create_customer', 'customer', cSule.id, daysAgo(40));
    audit(staff1, "Ibrahim's Tecno Camon", 'create_transaction_buy', 'transaction', tx[3].id, daysAgo(40));
    audit(manager, "Ngozi's Galaxy S23", 'approve_transaction', 'transaction', tx[3].id, daysAgo(40));
    audit(staff2, "Blessing's Infinix Note", 'create_transaction_buy', 'transaction', tx[4].id, daysAgo(38));
    audit(manager, "Ngozi's Galaxy S23", 'approve_transaction', 'transaction', tx[4].id, daysAgo(38));
    const rejectedTxId = tx.find((t) => t.status === 'rejected')!.id;
    audit(staff1, "Ibrahim's Tecno Camon", 'create_transaction_buy', 'transaction', rejectedTxId, daysAgo(35));
    audit(owner, "Tunde's iPhone 15 Pro", 'reject_transaction', 'transaction', rejectedTxId, daysAgo(35, 16));
    audit(staff1, "Ibrahim's Tecno Camon", 'create_transaction_sell', 'transaction', tx[5].id, daysAgo(20));
    audit(owner, "Tunde's iPhone 15 Pro", 'approve_transaction', 'transaction', tx[5].id, daysAgo(20));
    audit(staff2, "Blessing's Infinix Note", 'login', 'session', staff2.id, daysAgo(15, 8));
    audit(staff2, "Blessing's Infinix Note", 'create_transaction_sell', 'transaction', tx[6].id, daysAgo(15));
    audit(manager, "Ngozi's Galaxy S23", 'approve_transaction', 'transaction', tx[6].id, daysAgo(15));
    audit(staff1, "Ibrahim's Tecno Camon", 'create_transaction_sell', 'transaction', tx[10].id, daysAgo(12));
    audit(owner, "Tunde's iPhone 15 Pro", 'lock_item', 'inventory_item', iGB1005.id, daysAgo(2), { status: 'in_stock' }, { status: 'locked' });
    audit(staff2, "Unknown Android Device", 'login', 'session', staff1.id, daysAgo(1));
    audit(staff2, "Blessing's Infinix Note", 'create_transaction_sell', 'transaction', tx[11].id, daysAgo(7));
    audit(staff2, "Blessing's Infinix Note", 'create_transaction_transfer', 'transaction', tx[8].id, daysAgo(6));
    audit(manager, "Ngozi's Galaxy S23", 'create_transaction_transfer', 'transaction', tx[9].id, daysAgo(3));
    audit(staff2, "Blessing's Infinix Note", 'create_transaction_sell', 'transaction', tx[7].id, daysAgo(9));
    audit(manager, "Ngozi's Galaxy S23", 'approve_transaction', 'transaction', tx[7].id, daysAgo(9));
    audit(staff1, "Ibrahim's Tecno Camon", 'create_transaction_sell', 'transaction', tx.find((t) => t.status === 'pending' && t.amount_ngn > 20_000_000)!.id, daysAgo(0, 9));
    audit(staff2, "Blessing's Infinix Note", 'create_transaction_buy', 'transaction', tx.find((t) => t.status === 'pending' && t.amount_ngn < 20_000_000)!.id, daysAgo(0, 14));

    for (const a of auditRows) {
      await db.runAsync(
        `INSERT INTO audit_log (id, actor_id, actor_name, actor_role, action, entity_type, entity_id, before_json, after_json, device_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          a.id, a.actor_id, a.actor_name, a.actor_role, a.action, a.entity_type, a.entity_id,
          a.before_json ? await encryptField(a.before_json) : null,
          a.after_json ? await encryptField(a.after_json) : null,
          a.device_name, a.created_at,
        ]
      );
    }

    await db.runAsync("INSERT INTO meta (key, value) VALUES ('seeded', ?)", [new Date().toISOString()]);
  });
}
