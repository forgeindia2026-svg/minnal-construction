import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';

class CustomerReceiptsScreen extends StatefulWidget {
  final StaffApiClient api;
  const CustomerReceiptsScreen({super.key, required this.api});

  @override
  State<CustomerReceiptsScreen> createState() => _CustomerReceiptsScreenState();
}

class _CustomerReceiptsScreenState extends State<CustomerReceiptsScreen> {
  List<dynamic> _items = [];
  List<dynamic> _projects = [];
  bool _loading = true;
  String? _error;
  String _search = '';
  String _dateRange = 'ALL'; // ALL, THIS_MONTH, LAST_MONTH, FY_26_27, FY_25_26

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
      final data = await widget.api.listAllCustomerReceipts();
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

  String _fmtInr(dynamic v) {
    final n = (v is num) ? v.toDouble() : double.tryParse('$v') ?? 0;
    return NumberFormat('#,##,##0.00', 'en_IN').format(n);
  }

  String _fmtDate(String iso) {
    final parts = iso.split('-');
    return parts.length == 3 ? '${parts[2]}-${parts[1]}-${parts[0]}' : iso;
  }

  List<Map<String, dynamic>> get _filtered {
    final now = DateTime.now();
    final q = _search.trim().toLowerCase();
    final list = _items.cast<Map<String, dynamic>>();
    return list.where((r) {
      final iso = (r['paymentDate'] ?? '').toString();
      final d = DateTime.tryParse(iso);
      if (d != null) {
        if (_dateRange == 'THIS_MONTH' && (d.year != now.year || d.month != now.month)) return false;
        if (_dateRange == 'LAST_MONTH') {
          final lm = DateTime(now.year, now.month - 1, 1);
          if (d.year != lm.year || d.month != lm.month) return false;
        }
        if (_dateRange == 'FY_26_27' && (iso.compareTo('2026-04-01') < 0 || iso.compareTo('2027-03-31') > 0)) return false;
        if (_dateRange == 'FY_25_26' && (iso.compareTo('2025-04-01') < 0 || iso.compareTo('2026-03-31') > 0)) return false;
      }
      if (q.isNotEmpty) {
        final hay = '${r['referenceNumber'] ?? ''} ${r['projectCode'] ?? ''} ${r['projectName'] ?? ''} ${r['customerName'] ?? ''} ${r['paymentMode'] ?? ''} ${r['notes'] ?? ''}'.toLowerCase();
        if (!hay.contains(q)) return false;
      }
      return true;
    }).toList();
  }

  Future<void> _openNewModal() async {
    String? projectId;
    final voucherCtrl = TextEditingController();
    final amountCtrl = TextEditingController();
    final notesCtrl = TextEditingController();
    String mode = 'BANK_TRANSFER';
    DateTime date = DateTime.now();

    final ok = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.only(left: 16, right: 16, top: 16, bottom: MediaQuery.of(ctx).viewInsets.bottom + 16),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('New customer receipt', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                DropdownButtonFormField<String?>(
                  initialValue: projectId,
                  decoration: const InputDecoration(labelText: 'Project *', border: OutlineInputBorder(), isDense: true),
                  items: _projects.map((p) {
                    final pm = p as Map<String, dynamic>;
                    return DropdownMenuItem<String?>(
                      value: pm['id'].toString(),
                      child: Text('${pm['projectCode'] ?? ''} ${pm['projectName']}', overflow: TextOverflow.ellipsis),
                    );
                  }).toList(),
                  onChanged: (v) => setModalState(() => projectId = v),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: voucherCtrl,
                        decoration: const InputDecoration(labelText: 'Voucher no', hintText: 'Auto CR/26-27/...', border: OutlineInputBorder(), isDense: true),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () async {
                          final picked = await showDatePicker(context: ctx, initialDate: date, firstDate: DateTime(2020), lastDate: DateTime(2035));
                          if (picked != null) setModalState(() => date = picked);
                        },
                        icon: const Icon(Icons.calendar_today, size: 16),
                        label: Text(DateFormat('dd-MM-yyyy').format(date)),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: amountCtrl,
                        keyboardType: const TextInputType.numberWithOptions(decimal: true),
                        decoration: const InputDecoration(labelText: 'Amount (\u20B9) *', border: OutlineInputBorder(), isDense: true),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: mode,
                        decoration: const InputDecoration(labelText: 'Mode', border: OutlineInputBorder(), isDense: true),
                        items: const [
                          DropdownMenuItem(value: 'BANK_TRANSFER', child: Text('Bank Transfer')),
                          DropdownMenuItem(value: 'UPI', child: Text('UPI / GPAY')),
                          DropdownMenuItem(value: 'CASH', child: Text('Cash')),
                          DropdownMenuItem(value: 'CHEQUE', child: Text('Cheque')),
                        ],
                        onChanged: (v) => setModalState(() => mode = v ?? 'BANK_TRANSFER'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: notesCtrl,
                  decoration: const InputDecoration(labelText: 'Narration', border: OutlineInputBorder(), isDense: true),
                ),
                const SizedBox(height: 16),
                FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: const Color(0xFF1E3A5F), padding: const EdgeInsets.symmetric(vertical: 14)),
                  onPressed: () async {
                    final amt = double.tryParse(amountCtrl.text.trim()) ?? 0;
                    if (projectId == null || amt <= 0) return;
                    final nextNum = (_items.length + 1).toString().padLeft(3, '0');
                    final ref = voucherCtrl.text.trim().isEmpty ? 'CR/26-27/$nextNum' : voucherCtrl.text.trim();
                    try {
                      await widget.api.recordSitePayment(projectId!, {
                        'paymentDate': DateFormat('yyyy-MM-dd').format(date),
                        'amount': amt,
                        'paymentMethod': mode,
                        'referenceNumber': ref,
                        if (notesCtrl.text.trim().isNotEmpty) 'notes': notesCtrl.text.trim(),
                      });
                      if (ctx.mounted) Navigator.pop(ctx, true);
                    } catch (e) {
                      if (ctx.mounted) ScaffoldMessenger.of(ctx).showSnackBar(SnackBar(content: Text(e.toString())));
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
    if (ok == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    final rows = _filtered;
    final total = rows.fold<double>(0, (s, r) => s + ((r['amount'] as num?) ?? 0).toDouble());
    final pills = const [
      ('ALL', 'All dates'),
      ('THIS_MONTH', 'This month'),
      ('LAST_MONTH', 'Last month'),
      ('FY_26_27', 'FY 2026-27'),
      ('FY_25_26', 'FY 2025-26'),
    ];

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text('Customer receipts', style: TextStyle(fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0,
        bottom: const PreferredSize(preferredSize: Size.fromHeight(1), child: Divider(height: 1, color: Color(0xFFE2E8F0))),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: FilledButton.icon(
              onPressed: _openNewModal,
              style: FilledButton.styleFrom(backgroundColor: const Color(0xFF1E3A5F)),
              icon: const Icon(Icons.add, size: 16),
              label: const Text('New'),
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            if (_error != null)
              Padding(padding: const EdgeInsets.only(bottom: 10), child: Text(_error!, style: TextStyle(color: Colors.red.shade700))),
            TextField(
              onChanged: (v) => setState(() => _search = v),
              decoration: InputDecoration(
                prefixIcon: const Icon(Icons.search, size: 18, color: Color(0xFF94A3B8)),
                hintText: 'Search customer receipts',
                filled: true,
                fillColor: Colors.white,
                isDense: true,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE2E8F0))),
                enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE2E8F0))),
              ),
            ),
            const SizedBox(height: 10),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: pills.map((p) {
                  final active = _dateRange == p.$1;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(p.$2, style: TextStyle(fontSize: 12, color: active ? Colors.white : const Color(0xFF475569))),
                      selected: active,
                      selectedColor: const Color(0xFF1E3A5F),
                      backgroundColor: Colors.white,
                      side: BorderSide(color: active ? const Color(0xFF1E3A5F) : const Color(0xFFE2E8F0)),
                      onSelected: (_) => setState(() => _dateRange = p.$1),
                    ),
                  );
                }).toList(),
              ),
            ),
            const SizedBox(height: 12),
            Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              clipBehavior: Clip.antiAlias,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (!_loading && rows.isEmpty)
                    const Padding(
                      padding: EdgeInsets.all(28),
                      child: Text('No customer receipts found.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
                    )
                  else
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: DataTable(
                        headingRowHeight: 40,
                        dataRowMinHeight: 46,
                        dataRowMaxHeight: 58,
                        headingRowColor: WidgetStateProperty.all(const Color(0xFFF8FAFC)),
                        columns: const [
                          DataColumn(label: Text('Voucher no', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                          DataColumn(label: Text('Date', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                          DataColumn(label: Text('Project', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                          DataColumn(label: Text('Customer', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                          DataColumn(label: Text('Amount', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                          DataColumn(label: Text('Mode', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                          DataColumn(label: Text('Narration', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                        ],
                        rows: rows.asMap().entries.map((entry) {
                          final idx = entry.key;
                          final r = entry.value;
                          final vno = (r['referenceNumber'] ?? '').toString().isNotEmpty
                              ? r['referenceNumber'].toString()
                              : 'CR/26-27/${(rows.length - idx).toString().padLeft(3, '0')}';
                          final proj = '${r['projectCode'] ?? ''} ${r['projectName'] ?? ''}'.trim();
                          return DataRow(
                            cells: [
                              DataCell(Text(vno, style: const TextStyle(fontWeight: FontWeight.w600, color: Color(0xFF1E3A5F), fontSize: 12))),
                              DataCell(Text(_fmtDate((r['paymentDate'] ?? '').toString()), style: const TextStyle(fontSize: 12))),
                              DataCell(Text(proj, style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 12))),
                              DataCell(Text((r['customerName'] ?? '—').toString(), style: const TextStyle(fontSize: 12))),
                              DataCell(Text(_fmtInr(r['amount']), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12))),
                              DataCell(Text((r['paymentMode'] ?? '').toString(), style: const TextStyle(fontSize: 12))),
                              DataCell(Text((r['notes'] ?? '—').toString(), style: const TextStyle(fontSize: 12, color: Colors.black54))),
                            ],
                          );
                        }).toList(),
                      ),
                    ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    decoration: const BoxDecoration(
                      color: Color(0xFFF8FAFC),
                      border: Border(top: BorderSide(color: Color(0xFFE2E8F0))),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${rows.length} entries', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF475569))),
                        Text('Amount  ${_fmtInr(total)}', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
