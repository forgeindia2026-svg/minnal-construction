import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';

class _BillLine {
  String item = '';
  String description = '';
  String unit = '';
  double qty = 1;
  double rate = 0;
  double discount = 0;
  double taxPct = 0;

  double get base => (qty * rate - discount).clamp(0, double.infinity);
  double get tax => base * taxPct / 100;
  double get total => base + tax;
}

class NewClientBillPage extends StatefulWidget {
  final StaffApiClient api;
  const NewClientBillPage({super.key, required this.api});

  @override
  State<NewClientBillPage> createState() => _NewClientBillPageState();
}

class _NewClientBillPageState extends State<NewClientBillPage> {
  final _billNoCtrl = TextEditingController();
  final _clientCtrl = TextEditingController();
  final _stageCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  final _otherCtrl = TextEditingController();
  final _deductCtrl = TextEditingController();
  final _roundCtrl = TextEditingController();

  DateTime _date = DateTime.now();
  String _cashCredit = 'CREDIT';
  String? _projectId;
  List<dynamic> _projects = [];
  List<dynamic> _customers = [];
  int _existingCount = 0;
  final List<_BillLine> _lines = [];
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _loadMeta();
  }

  Future<void> _loadMeta() async {
    final projs = await widget.api.listProjects().catchError((_) => <dynamic>[]);
    final custs = await widget.api.listCustomers().catchError((_) => <dynamic>[]);
    final bills = await widget.api.listAccountingEntries('CLIENT_BILL').catchError((_) => <dynamic>[]);
    if (mounted) {
      setState(() {
        _projects = projs;
        _customers = custs;
        _existingCount = bills.length;
      });
    }
  }

  double get _subTotal => _lines.fold(0, (s, l) => s + l.base);
  double get _taxTotal => _lines.fold(0, (s, l) => s + l.tax);
  double get _netTotal {
    final oc = double.tryParse(_otherCtrl.text) ?? 0;
    final ded = double.tryParse(_deductCtrl.text) ?? 0;
    final ro = double.tryParse(_roundCtrl.text) ?? 0;
    return (_subTotal + _taxTotal + oc - ded + ro).clamp(0, double.infinity);
  }

  String _fmt(double v) => NumberFormat('#,##,##0.00', 'en_IN').format(v);

  InputDecoration _cleanInput(String hint) => InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(color: Color(0xFF94A3B8), fontSize: 13),
        filled: true,
        fillColor: Colors.white,
        isDense: true,
        contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: Color(0xFFCBD5E1))),
        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: Color(0xFFCBD5E1))),
        focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: Color(0xFF1E3A5F), width: 1.4)),
      );

  Widget _labeledField(String label, Widget child, {String? helper}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: Color(0xFF475569))),
        const SizedBox(height: 6),
        child,
        if (helper != null) ...[
          const SizedBox(height: 4),
          Text(helper, style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8))),
        ],
      ],
    );
  }

  Future<void> _openLineSheet([int? editIdx]) async {
    final line = editIdx != null ? _lines[editIdx] : _BillLine();
    final itemCtrl = TextEditingController(text: line.item);
    final descCtrl = TextEditingController(text: line.description);
    final unitCtrl = TextEditingController(text: line.unit);
    final qtyCtrl = TextEditingController(text: line.qty.toString());
    final rateCtrl = TextEditingController(text: line.rate == 0 ? '' : line.rate.toString());
    final discCtrl = TextEditingController(text: line.discount == 0 ? '' : line.discount.toString());
    final taxCtrl = TextEditingController(text: line.taxPct == 0 ? '' : line.taxPct.toString());

    final ok = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(left: 16, right: 16, top: 16, bottom: MediaQuery.of(ctx).viewInsets.bottom + 16),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(editIdx == null ? 'Add item line' : 'Edit line ${editIdx + 1}',
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
              TextField(controller: itemCtrl, decoration: _cleanInput('Item / Work name *')),
              const SizedBox(height: 10),
              TextField(controller: descCtrl, decoration: _cleanInput('Description')),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(child: TextField(controller: unitCtrl, decoration: _cleanInput('Unit (Sq.ft)'))),
                  const SizedBox(width: 8),
                  Expanded(child: TextField(controller: qtyCtrl, keyboardType: TextInputType.number, decoration: _cleanInput('Qty'))),
                  const SizedBox(width: 8),
                  Expanded(child: TextField(controller: rateCtrl, keyboardType: TextInputType.number, decoration: _cleanInput('Rate'))),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(child: TextField(controller: discCtrl, keyboardType: TextInputType.number, decoration: _cleanInput('Discount'))),
                  const SizedBox(width: 8),
                  Expanded(child: TextField(controller: taxCtrl, keyboardType: TextInputType.number, decoration: _cleanInput('Tax %'))),
                ],
              ),
              const SizedBox(height: 14),
              FilledButton(
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFF1E3A5F), padding: const EdgeInsets.symmetric(vertical: 14)),
                onPressed: () {
                  line.item = itemCtrl.text.trim();
                  line.description = descCtrl.text.trim();
                  line.unit = unitCtrl.text.trim();
                  line.qty = double.tryParse(qtyCtrl.text) ?? 1;
                  line.rate = double.tryParse(rateCtrl.text) ?? 0;
                  line.discount = double.tryParse(discCtrl.text) ?? 0;
                  line.taxPct = double.tryParse(taxCtrl.text) ?? 0;
                  Navigator.pop(ctx, true);
                },
                child: const Text('Done'),
              ),
            ],
          ),
        ),
      ),
    );
    if (ok == true) {
      setState(() {
        if (editIdx == null) _lines.add(line);
      });
    }
  }

  Future<void> _save() async {
    if (_clientCtrl.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please enter Client name')));
      return;
    }
    setState(() => _saving = true);
    try {
      final nextNum = (_existingCount + 1).toString().padLeft(3, '0');
      final finalBillNo = _billNoCtrl.text.trim().isEmpty ? 'CB/26-27/$nextNum' : _billNoCtrl.text.trim();
      final itemSummary = _lines.map((l) => '${l.item} (${l.qty} ${l.unit} x ₹${l.rate})').join('; ');
      final notes = [
        if (_stageCtrl.text.trim().isNotEmpty) 'Stage: ${_stageCtrl.text.trim()}',
        if (_notesCtrl.text.trim().isNotEmpty) _notesCtrl.text.trim(),
        if (itemSummary.isNotEmpty) 'Items: $itemSummary',
      ].join(' | ');

      await widget.api.createAccountingEntry({
        'projectId': ?_projectId,
        'entryType': 'CLIENT_BILL',
        'partyName': _clientCtrl.text.trim(),
        'referenceNo': finalBillNo,
        'entryDate': DateFormat('yyyy-MM-dd').format(_date),
        'amount': _netTotal > 0 ? _netTotal : 1,
        'paymentMode': _cashCredit,
        'status': _cashCredit == 'CASH' ? 'PAID' : 'OPEN',
        if (notes.isNotEmpty) 'notes': notes,
      });
      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Widget _whiteCard({required Widget child}) => Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: const Color(0xFFE2E8F0)),
        ),
        child: child,
      );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text('New client bill', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 18)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F172A),
        elevation: 0,
        bottom: const PreferredSize(preferredSize: Size.fromHeight(1), child: Divider(height: 1, color: Color(0xFFE2E8F0))),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16),
            child: FilledButton.icon(
              onPressed: _saving ? null : _save,
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF1E3A5F),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              ),
              icon: const Icon(Icons.save_outlined, size: 16),
              label: Text(_saving ? 'Saving...' : 'Save'),
            ),
          ),
        ],
      ),
      body: LayoutBuilder(
        builder: (context, constraints) {
          final isWide = constraints.maxWidth >= 760;

          final billNoField = _labeledField(
            'Bill No',
            TextField(controller: _billNoCtrl, decoration: _cleanInput('')),
            helper: 'Left empty: the next number is given on save',
          );

          final dateField = _labeledField(
            'Date *',
            InkWell(
              onTap: () async {
                final d = await showDatePicker(
                  context: context,
                  initialDate: _date,
                  firstDate: DateTime(2020),
                  lastDate: DateTime(2035),
                );
                if (d != null) setState(() => _date = d);
              },
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: const Color(0xFFCBD5E1)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(DateFormat('MM/dd/yyyy').format(_date), style: const TextStyle(fontSize: 13, color: Color(0xFF0F172A))),
                    const Icon(Icons.calendar_today_outlined, size: 16, color: Color(0xFF475569)),
                  ],
                ),
              ),
            ),
          );

          final cashCreditField = _labeledField(
            'Cash / Credit *',
            DropdownButtonFormField<String>(
              initialValue: _cashCredit,
              decoration: _cleanInput(''),
              items: const [
                DropdownMenuItem(value: 'CREDIT', child: Text('CREDIT', style: TextStyle(fontSize: 13))),
                DropdownMenuItem(value: 'CASH', child: Text('CASH', style: TextStyle(fontSize: 13))),
              ],
              onChanged: (v) => setState(() => _cashCredit = v ?? 'CREDIT'),
            ),
          );

          final projectField = _labeledField(
            'Project',
            DropdownButtonFormField<String?>(
              initialValue: _projectId,
              isExpanded: true,
              decoration: _cleanInput('Type to search...'),
              items: [
                const DropdownMenuItem<String?>(value: null, child: Text('Type to search...', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 13))),
                ..._projects.map((p) {
                  final pm = p as Map<String, dynamic>;
                  return DropdownMenuItem<String?>(
                    value: pm['id'].toString(),
                    child: Text('${pm['projectName']}', overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13)),
                  );
                }),
              ],
              onChanged: (v) {
                setState(() => _projectId = v);
                if (v != null && _clientCtrl.text.trim().isEmpty) {
                  for (final p in _projects) {
                    final pm = p as Map<String, dynamic>;
                    if (pm['id'].toString() == v && pm['customerId'] != null) {
                      for (final c in _customers) {
                        final cm = c as Map<String, dynamic>;
                        if (cm['id'] == pm['customerId']) {
                          _clientCtrl.text = (cm['name'] ?? '').toString();
                          break;
                        }
                      }
                    }
                  }
                }
              },
            ),
          );

          final clientField = _labeledField(
            'Client *',
            TextField(controller: _clientCtrl, decoration: _cleanInput('Type to search...')),
          );

          final stageField = _labeledField(
            'For stage',
            TextField(controller: _stageCtrl, decoration: _cleanInput('Type to search...')),
          );

          final otherField = _labeledField(
            'Other charges',
            TextField(controller: _otherCtrl, keyboardType: TextInputType.number, onChanged: (_) => setState(() {}), decoration: _cleanInput('')),
          );
          final deductField = _labeledField(
            'Deduction',
            TextField(controller: _deductCtrl, keyboardType: TextInputType.number, onChanged: (_) => setState(() {}), decoration: _cleanInput('')),
          );
          final roundField = _labeledField(
            'Round off',
            TextField(controller: _roundCtrl, keyboardType: TextInputType.number, onChanged: (_) => setState(() {}), decoration: _cleanInput('')),
          );

          return Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1120),
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  _whiteCard(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          if (isWide)
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Expanded(child: billNoField),
                                const SizedBox(width: 14),
                                Expanded(child: dateField),
                                const SizedBox(width: 14),
                                Expanded(child: cashCreditField),
                              ],
                            )
                          else ...[
                            billNoField,
                            const SizedBox(height: 12),
                            Row(children: [Expanded(child: dateField), const SizedBox(width: 10), Expanded(child: cashCreditField)]),
                          ],
                          const SizedBox(height: 14),
                          if (isWide)
                            Row(
                              children: [
                                Expanded(child: projectField),
                                const SizedBox(width: 14),
                                Expanded(child: clientField),
                                const SizedBox(width: 14),
                                Expanded(child: stageField),
                              ],
                            )
                          else ...[
                            projectField,
                            const SizedBox(height: 12),
                            clientField,
                            const SizedBox(height: 12),
                            stageField,
                          ],
                          const SizedBox(height: 14),
                          _labeledField('Notes', TextField(controller: _notesCtrl, maxLines: 2, decoration: _cleanInput(''))),
                          const SizedBox(height: 14),
                          Row(
                            children: [
                              Expanded(child: otherField),
                              const SizedBox(width: 12),
                              Expanded(child: deductField),
                              const SizedBox(width: 12),
                              Expanded(child: roundField),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  _whiteCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text('Items', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: Color(0xFF0F172A))),
                              OutlinedButton.icon(
                                onPressed: () => _openLineSheet(),
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: const Color(0xFF0F172A),
                                  side: const BorderSide(color: Color(0xFFE2E8F0)),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                ),
                                icon: const Icon(Icons.add, size: 16),
                                label: const Text('Add line', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 12)),
                              ),
                            ],
                          ),
                        ),
                        const Divider(height: 1, color: Color(0xFFE2E8F0)),
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          child: ConstrainedBox(
                            constraints: BoxConstraints(minWidth: isWide ? 1040 : 680),
                            child: DataTable(
                              headingRowHeight: 40,
                              dataRowMinHeight: 46,
                              dataRowMaxHeight: 54,
                              headingRowColor: WidgetStateProperty.all(const Color(0xFFF8FAFC)),
                              columns: const [
                                DataColumn(label: Text('#', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                                DataColumn(label: Text('Item', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                                DataColumn(label: Text('Description', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                                DataColumn(label: Text('Unit', style: TextStyle(fontSize: 12, color: Color(0xFF64748B)))),
                                DataColumn(label: Text('Qty', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                                DataColumn(label: Text('Rate', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                                DataColumn(label: Text('Discount', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                                DataColumn(label: Text('Tax %', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                                DataColumn(label: Text('Amount', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                                DataColumn(label: Text('Total', style: TextStyle(fontSize: 12, color: Color(0xFF64748B))), numeric: true),
                                DataColumn(label: Text('')),
                              ],
                              rows: _lines.asMap().entries.map((entry) {
                                final idx = entry.key;
                                final l = entry.value;
                                return DataRow(
                                  cells: [
                                    DataCell(Text('${idx + 1}')),
                                    DataCell(Text(l.item.isEmpty ? 'Item' : l.item, style: const TextStyle(fontWeight: FontWeight.w600)), onTap: () => _openLineSheet(idx)),
                                    DataCell(Text(l.description), onTap: () => _openLineSheet(idx)),
                                    DataCell(Text(l.unit)),
                                    DataCell(Text('${l.qty}')),
                                    DataCell(Text(_fmt(l.rate))),
                                    DataCell(Text(_fmt(l.discount))),
                                    DataCell(Text('${l.taxPct}%')),
                                    DataCell(Text(_fmt(l.base))),
                                    DataCell(Text(_fmt(l.total), style: const TextStyle(fontWeight: FontWeight.w700))),
                                    DataCell(
                                      IconButton(
                                        icon: const Icon(Icons.delete_outline, color: Colors.red, size: 18),
                                        onPressed: () => setState(() => _lines.removeAt(idx)),
                                      ),
                                    ),
                                  ],
                                );
                              }).toList(),
                            ),
                          ),
                        ),
                        if (_lines.isEmpty)
                          const Padding(
                            padding: EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                            child: Text('No lines yet', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 13)),
                          ),
                        const Divider(height: 1, color: Color(0xFFE2E8F0)),
                        InkWell(
                          onTap: () => _openLineSheet(),
                          child: const Padding(
                            padding: EdgeInsets.symmetric(vertical: 12),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.add, size: 16, color: Color(0xFF0F172A)),
                                SizedBox(width: 6),
                                Text('Add line', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: Color(0xFF0F172A))),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),
                  _whiteCard(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 16),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          _sumCol('Sub total', _fmt(_subTotal), false),
                          const SizedBox(width: 28),
                          _sumCol('Tax', _fmt(_taxTotal), false),
                          const SizedBox(width: 28),
                          _sumCol('Net total', _fmt(_netTotal), true),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _sumCol(String label, String val, bool bold) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
        const SizedBox(height: 2),
        Text(
          val,
          style: TextStyle(
            fontSize: bold ? 20 : 14,
            fontWeight: bold ? FontWeight.w800 : FontWeight.w500,
            color: bold ? const Color(0xFF1E3A5F) : const Color(0xFF0F172A),
          ),
        ),
      ],
    );
  }
}
