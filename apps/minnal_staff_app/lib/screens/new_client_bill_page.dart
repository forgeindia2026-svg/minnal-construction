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
              TextField(controller: itemCtrl, decoration: const InputDecoration(labelText: 'Item *', border: OutlineInputBorder(), isDense: true)),
              const SizedBox(height: 10),
              TextField(controller: descCtrl, decoration: const InputDecoration(labelText: 'Description', border: OutlineInputBorder(), isDense: true)),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(child: TextField(controller: unitCtrl, decoration: const InputDecoration(labelText: 'Unit', border: OutlineInputBorder(), isDense: true))),
                  const SizedBox(width: 8),
                  Expanded(child: TextField(controller: qtyCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Qty', border: OutlineInputBorder(), isDense: true))),
                  const SizedBox(width: 8),
                  Expanded(child: TextField(controller: rateCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Rate', border: OutlineInputBorder(), isDense: true))),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(child: TextField(controller: discCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Discount', border: OutlineInputBorder(), isDense: true))),
                  const SizedBox(width: 8),
                  Expanded(child: TextField(controller: taxCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Tax %', border: OutlineInputBorder(), isDense: true))),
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF6F7F9),
      appBar: AppBar(
        title: const Text('New client bill', style: TextStyle(fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF181614),
        elevation: 0.5,
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: FilledButton.icon(
              onPressed: _saving ? null : _save,
              style: FilledButton.styleFrom(backgroundColor: const Color(0xFF1E3A5F)),
              icon: const Icon(Icons.save_outlined, size: 16),
              label: Text(_saving ? 'Saving...' : 'Save'),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  TextField(
                    controller: _billNoCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Bill No',
                      helperText: 'Left empty: the next number is given on save',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () async {
                            final d = await showDatePicker(
                              context: context,
                              initialDate: _date,
                              firstDate: DateTime(2020),
                              lastDate: DateTime(2035),
                            );
                            if (d != null) setState(() => _date = d);
                          },
                          icon: const Icon(Icons.calendar_today, size: 16),
                          label: Text(DateFormat('dd/MM/yyyy').format(_date)),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _cashCredit,
                          decoration: const InputDecoration(labelText: 'Cash / Credit *', border: OutlineInputBorder(), isDense: true),
                          items: const [
                            DropdownMenuItem(value: 'CREDIT', child: Text('CREDIT')),
                            DropdownMenuItem(value: 'CASH', child: Text('CASH')),
                          ],
                          onChanged: (v) => setState(() => _cashCredit = v ?? 'CREDIT'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String?>(
                    initialValue: _projectId,
                    decoration: const InputDecoration(labelText: 'Project', border: OutlineInputBorder(), isDense: true),
                    items: [
                      const DropdownMenuItem<String?>(value: null, child: Text('Select project...')),
                      ..._projects.map((p) {
                        final pm = p as Map<String, dynamic>;
                        return DropdownMenuItem<String?>(
                          value: pm['id'].toString(),
                          child: Text('${pm['projectName']}', overflow: TextOverflow.ellipsis),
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
                  const SizedBox(height: 10),
                  TextField(
                    controller: _clientCtrl,
                    decoration: const InputDecoration(labelText: 'Client *', border: OutlineInputBorder(), isDense: true),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _stageCtrl,
                    decoration: const InputDecoration(labelText: 'For stage', border: OutlineInputBorder(), isDense: true),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _notesCtrl,
                    maxLines: 2,
                    decoration: const InputDecoration(labelText: 'Notes', border: OutlineInputBorder(), isDense: true),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _otherCtrl,
                          keyboardType: TextInputType.number,
                          onChanged: (_) => setState(() {}),
                          decoration: const InputDecoration(labelText: 'Other charges', border: OutlineInputBorder(), isDense: true),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: TextField(
                          controller: _deductCtrl,
                          keyboardType: TextInputType.number,
                          onChanged: (_) => setState(() {}),
                          decoration: const InputDecoration(labelText: 'Deduction', border: OutlineInputBorder(), isDense: true),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: TextField(
                          controller: _roundCtrl,
                          keyboardType: TextInputType.number,
                          onChanged: (_) => setState(() {}),
                          decoration: const InputDecoration(labelText: 'Round off', border: OutlineInputBorder(), isDense: true),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Items', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                      OutlinedButton.icon(
                        onPressed: () => _openLineSheet(),
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Add line'),
                      ),
                    ],
                  ),
                ),
                const Divider(height: 1),
                if (_lines.isEmpty)
                  const Padding(
                    padding: EdgeInsets.all(16),
                    child: Text('No lines yet', style: TextStyle(color: Colors.black45)),
                  )
                else
                  ..._lines.asMap().entries.map((entry) {
                    final idx = entry.key;
                    final l = entry.value;
                    return ListTile(
                      dense: true,
                      title: Text('${idx + 1}. ${l.item.isEmpty ? "Item" : l.item}', style: const TextStyle(fontWeight: FontWeight.bold)),
                      subtitle: Text('${l.qty} ${l.unit} x ₹${l.rate} (Tax ${l.taxPct}%)'),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text('₹${_fmt(l.total)}', style: const TextStyle(fontWeight: FontWeight.bold)),
                          IconButton(
                            icon: const Icon(Icons.delete_outline, color: Colors.red, size: 18),
                            onPressed: () => setState(() => _lines.removeAt(idx)),
                          ),
                        ],
                      ),
                      onTap: () => _openLineSheet(idx),
                    );
                  }),
                const Divider(height: 1),
                TextButton.icon(
                  onPressed: () => _openLineSheet(),
                  icon: const Icon(Icons.add),
                  label: const Text('Add line'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  _sumCol('Sub total', _fmt(_subTotal), false),
                  const SizedBox(width: 24),
                  _sumCol('Tax', _fmt(_taxTotal), false),
                  const SizedBox(width: 24),
                  _sumCol('Net total', _fmt(_netTotal), true),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _sumCol(String label, String val, bool bold) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Text(label, style: const TextStyle(fontSize: 11, color: Colors.black54)),
        const SizedBox(height: 2),
        Text(val, style: TextStyle(fontSize: bold ? 18 : 14, fontWeight: bold ? FontWeight.bold : FontWeight.w500, color: bold ? const Color(0xFF1E3A5F) : Colors.black87)),
      ],
    );
  }
}
