import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';
import 'new_client_bill_page.dart';

class AccountingScreen extends StatefulWidget {
  final StaffApiClient api;
  final String mode; // PURCHASE_BILL, CLIENT_BILL, CUSTOMER_RECEIPT, SUPPLIER_PAYMENT, EXPENSE, OTHER_INCOME

  const AccountingScreen({super.key, required this.api, required this.mode});

  @override
  State<AccountingScreen> createState() => _AccountingScreenState();
}

class _AccountingScreenState extends State<AccountingScreen> {
  List<dynamic> _items = [];
  List<dynamic> _projects = [];
  bool _loading = true;
  String? _error;

  bool get _isReceipt => widget.mode == 'CUSTOMER_RECEIPT';
  bool get _isExpense => widget.mode == 'EXPENSE';
  bool get _showStatus => widget.mode == 'PURCHASE_BILL' || widget.mode == 'CLIENT_BILL';

  String get _title {
    switch (widget.mode) {
      case 'PURCHASE_BILL':
        return 'Purchase bills';
      case 'CLIENT_BILL':
        return 'Client bills';
      case 'CUSTOMER_RECEIPT':
        return 'Customer receipts';
      case 'SUPPLIER_PAYMENT':
        return 'Supplier payments';
      case 'EXPENSE':
        return 'Expenses';
      default:
        return 'Other income';
    }
  }

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final projs = await widget.api.listProjects().catchError((_) => <dynamic>[]);
      final data = _isReceipt
          ? await widget.api.listAllCustomerReceipts()
          : _isExpense
              ? await widget.api.listAllExpenses()
              : await widget.api.listAccountingEntries(widget.mode);
      if (mounted) {
        setState(() {
          _projects = projs;
          _items = data;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _inr(dynamic v) {
    final n = (v is num) ? v.toDouble() : double.tryParse('$v') ?? 0;
    return '₹${NumberFormat('#,##,###', 'en_IN').format(n.round())}';
  }

  Future<void> _openAddSheet() async {
    String? projectId;
    final manualProjectCtrl = TextEditingController();
    final partyCtrl = TextEditingController();
    final refCtrl = TextEditingController();
    final amountCtrl = TextEditingController();
    final notesCtrl = TextEditingController();
    String paymentMode = 'BANK_TRANSFER';
    String category = 'MATERIAL';
    DateTime selectedDate = DateTime.now();

    final saved = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.only(
            left: 16,
            right: 16,
            top: 16,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 16,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('New $_title', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                DropdownButtonFormField<String?>(
                  initialValue: projectId,
                  decoration: InputDecoration(
                    labelText: (_isReceipt || _isExpense) ? 'Project *' : 'Project (Optional)',
                    border: const OutlineInputBorder(),
                    isDense: true,
                  ),
                  items: [
                    if (!_isReceipt && !_isExpense)
                      const DropdownMenuItem<String?>(value: null, child: Text('General / Office')),
                    if (!_isReceipt && !_isExpense)
                      const DropdownMenuItem<String?>(value: '__MANUAL__', child: Text('+ Enter project manually')),
                    ..._projects.map((p) {
                      final pm = p as Map<String, dynamic>;
                      return DropdownMenuItem<String?>(
                        value: pm['id'].toString(),
                        child: Text('${pm['projectName']} (${pm['projectCode'] ?? ''})', overflow: TextOverflow.ellipsis),
                      );
                    }),
                  ],
                  onChanged: (v) => setModalState(() => projectId = v),
                ),
                if (projectId == '__MANUAL__') ...[
                  const SizedBox(height: 10),
                  TextField(
                    controller: manualProjectCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Manual Project / Site Name',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                  ),
                ],
                const SizedBox(height: 10),
                TextField(
                  controller: partyCtrl,
                  decoration: InputDecoration(
                    labelText: _isReceipt
                        ? 'Notes / Stage'
                        : _isExpense
                            ? 'Description *'
                            : 'Party / Supplier / Client *',
                    border: const OutlineInputBorder(),
                    isDense: true,
                  ),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: refCtrl,
                        decoration: InputDecoration(
                          labelText: _isExpense ? 'Paid To' : 'Bill / Ref No',
                          border: const OutlineInputBorder(),
                          isDense: true,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextField(
                        controller: amountCtrl,
                        keyboardType: const TextInputType.numberWithOptions(decimal: true),
                        decoration: const InputDecoration(
                          labelText: 'Amount (₹) *',
                          border: OutlineInputBorder(),
                          isDense: true,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: paymentMode,
                        decoration: const InputDecoration(
                          labelText: 'Mode',
                          border: OutlineInputBorder(),
                          isDense: true,
                        ),
                        items: const [
                          DropdownMenuItem(value: 'BANK_TRANSFER', child: Text('Bank Transfer')),
                          DropdownMenuItem(value: 'UPI', child: Text('UPI')),
                          DropdownMenuItem(value: 'CASH', child: Text('Cash')),
                          DropdownMenuItem(value: 'CHEQUE', child: Text('Cheque')),
                          DropdownMenuItem(value: 'CREDIT', child: Text('Credit')),
                        ],
                        onChanged: (v) => setModalState(() => paymentMode = v ?? 'BANK_TRANSFER'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () async {
                          final picked = await showDatePicker(
                            context: ctx,
                            initialDate: selectedDate,
                            firstDate: DateTime(2020),
                            lastDate: DateTime(2035),
                          );
                          if (picked != null) setModalState(() => selectedDate = picked);
                        },
                        icon: const Icon(Icons.calendar_today, size: 16),
                        label: Text(DateFormat('yyyy-MM-dd').format(selectedDate)),
                      ),
                    ),
                  ],
                ),
                if (_isExpense) ...[
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    initialValue: category,
                    decoration: const InputDecoration(
                      labelText: 'Category',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                    items: const [
                      DropdownMenuItem(value: 'MATERIAL', child: Text('Material')),
                      DropdownMenuItem(value: 'LABOUR', child: Text('Labour')),
                      DropdownMenuItem(value: 'EQUIPMENT', child: Text('Equipment / Rent')),
                      DropdownMenuItem(value: 'TRANSPORT', child: Text('Transport')),
                      DropdownMenuItem(value: 'OTHER', child: Text('Other')),
                    ],
                    onChanged: (v) => setModalState(() => category = v ?? 'MATERIAL'),
                  ),
                ],
                if (!_isReceipt && !_isExpense) ...[
                  const SizedBox(height: 10),
                  TextField(
                    controller: notesCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Notes',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                  ),
                ],
                const SizedBox(height: 16),
                FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614), padding: const EdgeInsets.symmetric(vertical: 14)),
                  onPressed: () async {
                    final amt = double.tryParse(amountCtrl.text.trim()) ?? 0;
                    if (amt <= 0) return;
                    if ((_isReceipt || _isExpense) && projectId == null) return;
                    if (!_isReceipt && partyCtrl.text.trim().isEmpty) return;

                    final dateStr = DateFormat('yyyy-MM-dd').format(selectedDate);
                    try {
                      if (_isReceipt) {
                        await widget.api.recordSitePayment(projectId!, {
                          'paymentDate': dateStr,
                          'amount': amt,
                          'paymentMethod': paymentMode,
                          if (refCtrl.text.trim().isNotEmpty) 'referenceNumber': refCtrl.text.trim(),
                          if (partyCtrl.text.trim().isNotEmpty) 'notes': partyCtrl.text.trim(),
                        });
                      } else if (_isExpense) {
                        await widget.api.recordSiteExpense(projectId!, {
                          'expenseDate': dateStr,
                          'category': category,
                          'description': partyCtrl.text.trim(),
                          if (refCtrl.text.trim().isNotEmpty) 'payeeName': refCtrl.text.trim(),
                          'amount': amt,
                          'paymentMethod': paymentMode,
                        });
                      } else {
                        final isManual = projectId == '__MANUAL__';
                        final customProj = isManual && manualProjectCtrl.text.trim().isNotEmpty
                            ? 'Project: ${manualProjectCtrl.text.trim()}'
                            : '';
                        final combinedNotes = [
                          if (customProj.isNotEmpty) customProj,
                          if (notesCtrl.text.trim().isNotEmpty) notesCtrl.text.trim(),
                        ].join(' | ');
                        await widget.api.createAccountingEntry({
                          if (projectId != null && !isManual) 'projectId': projectId,
                          'entryType': widget.mode,
                          'partyName': partyCtrl.text.trim(),
                          if (refCtrl.text.trim().isNotEmpty) 'referenceNo': refCtrl.text.trim(),
                          'entryDate': dateStr,
                          'amount': amt,
                          'paymentMode': paymentMode,
                          'status': _showStatus ? 'OPEN' : 'PAID',
                          if (combinedNotes.isNotEmpty) 'notes': combinedNotes,
                        });
                      }
                      if (ctx.mounted) Navigator.pop(ctx, true);
                    } catch (e) {
                      if (ctx.mounted) {
                        ScaffoldMessenger.of(ctx).showSnackBar(SnackBar(content: Text(e.toString())));
                      }
                    }
                  },
                  child: const Text('Save'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
    if (saved == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    final total = _items.fold<double>(
      0,
      (sum, e) => sum + (((e as Map<String, dynamic>)['amount'] as num?) ?? 0).toDouble(),
    );

    return Scaffold(
      appBar: AppBar(
        title: Text(_title),
        backgroundColor: const Color(0xFF181614),
        foregroundColor: Colors.white,
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          if (widget.mode == 'CLIENT_BILL') {
            final saved = await Navigator.push<bool>(
              context,
              MaterialPageRoute(builder: (_) => NewClientBillPage(api: widget.api)),
            );
            if (saved == true) _load();
          } else {
            _openAddSheet();
          }
        },
        backgroundColor: const Color(0xFF181614),
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add, color: Color(0xFFF59E0B)),
        label: const Text('Add'),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            if (_error != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Text(_error!, style: TextStyle(color: Colors.red.shade700)),
              ),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF181614),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('${_items.length} entries', style: const TextStyle(color: Colors.white70, fontSize: 13)),
                  Text(_inr(total), style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 18, fontWeight: FontWeight.bold)),
                ],
              ),
            ),
            const SizedBox(height: 12),
            if (!_loading && _items.isEmpty)
              const Padding(
                padding: EdgeInsets.all(32),
                child: Text('No entries recorded yet.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              ),
            ..._items.map((raw) {
              final m = raw as Map<String, dynamic>;
              final title = _isReceipt
                  ? ((m['notes'] ?? '').toString().isNotEmpty ? m['notes'].toString() : 'Customer Receipt')
                  : _isExpense
                      ? (m['description'] ?? '').toString()
                      : (m['partyName'] ?? '').toString();
              final date = (_isReceipt ? m['paymentDate'] : _isExpense ? m['expenseDate'] : m['entryDate']) ?? '';
              final ref = (_isReceipt ? m['referenceNumber'] : _isExpense ? m['paidTo'] : m['referenceNo']) ?? '';
              final status = (_isReceipt ? 'RECEIVED' : _isExpense ? (m['category'] ?? 'EXPENSE') : (m['status'] ?? 'OPEN')).toString();

              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                child: ListTile(
                  title: Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  subtitle: Text(
                    '${m['projectName'] ?? ''} • $date${ref.toString().isNotEmpty ? ' • $ref' : ''}',
                    style: const TextStyle(fontSize: 12),
                  ),
                  trailing: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(_inr(m['amount']), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      const SizedBox(height: 2),
                      Text(
                        status,
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                          color: (status == 'PAID' || status == 'RECEIVED') ? Colors.green.shade700 : Colors.amber.shade800,
                        ),
                      ),
                    ],
                  ),
                  onLongPress: (!_isReceipt && !_isExpense && _showStatus && status != 'PAID')
                      ? () async {
                          await widget.api.updateAccountingStatus(m['id'].toString(), 'PAID');
                          _load();
                        }
                      : null,
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
