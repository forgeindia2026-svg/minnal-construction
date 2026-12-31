import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';

class NewProjectPage extends StatefulWidget {
  final StaffApiClient api;
  const NewProjectPage({super.key, required this.api});

  @override
  State<NewProjectPage> createState() => _NewProjectPageState();
}

class _NewProjectPageState extends State<NewProjectPage> {
  final _codeCtrl = TextEditingController();
  final _nameCtrl = TextEditingController();
  final _locCtrl = TextEditingController();
  final _areaCtrl = TextEditingController();
  final _contractCtrl = TextEditingController();
  final _costCtrl = TextEditingController();
  final _addrCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();

  List<dynamic> _customers = [];
  String? _selectedCustomerId;
  String _type = '';
  String _status = 'Open';
  DateTime? _startDate;
  DateTime? _plannedFinish;
  bool _saving = false;
  String? _err;

  final List<Map<String, dynamic>> _paymentStages = [
    {'name': '', 'due': null as DateTime?, 'pct': ''},
  ];
  final List<Map<String, dynamic>> _estimateLines = [];

  @override
  void initState() {
    super.initState();
    _loadCustomers();
  }

  Future<void> _loadCustomers() async {
    try {
      final list = await widget.api.listCustomers();
      if (mounted) {
        setState(() {
          _customers = list;
          if (list.isNotEmpty) {
            _selectedCustomerId = (list.first as Map<String, dynamic>)['id']?.toString();
          }
        });
      }
    } catch (_) {}
  }

  InputDecoration _boxDec(String hint, {Widget? suffix}) => InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(color: Colors.black38, fontSize: 14),
        filled: true,
        fillColor: Colors.white,
        suffixIcon: suffix,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Colors.black12)),
        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Colors.black12)),
        focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFB86628), width: 1.4)),
      );

  Widget _field(String label, Widget child) => Padding(
        padding: const EdgeInsets.only(bottom: 14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF334155))),
            const SizedBox(height: 6),
            child,
          ],
        ),
      );

  Future<void> _editStageSheet(int initialIdx) async {
    int curIdx = initialIdx;
    final contractVal = double.tryParse(_contractCtrl.text.trim()) ?? 0;

    void loadCtrls(int i, TextEditingController n, TextEditingController p, TextEditingController a) {
      final st = _paymentStages[i];
      n.text = st['name']?.toString() ?? '';
      p.text = st['pct']?.toString() ?? '';
      a.text = st['amt']?.toString() ?? '';
    }

    final nameCtrl = TextEditingController();
    final pctCtrl = TextEditingController();
    final amtCtrl = TextEditingController();
    loadCtrls(curIdx, nameCtrl, pctCtrl, amtCtrl);
    DateTime? due = _paymentStages[curIdx]['due'] as DateTime?;

    void saveCurrent() {
      _paymentStages[curIdx]['name'] = nameCtrl.text.trim();
      _paymentStages[curIdx]['pct'] = pctCtrl.text.trim();
      _paymentStages[curIdx]['amt'] = amtCtrl.text.trim();
      _paymentStages[curIdx]['due'] = due;
    }

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(22))),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Padding(
          padding: EdgeInsets.fromLTRB(20, 14, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Center(
                  child: Container(
                    width: 36,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(color: Colors.black12, borderRadius: BorderRadius.circular(2)),
                  ),
                ),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        'Payment stage ${curIdx + 1} of ${_paymentStages.length}',
                        style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
                      onPressed: () {
                        setState(() => _paymentStages.removeAt(curIdx));
                        Navigator.pop(ctx);
                      },
                    ),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () {
                        setState(saveCurrent);
                        Navigator.pop(ctx);
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                _field('Stage', TextField(controller: nameCtrl, decoration: _boxDec('Stage name'))),
                Row(
                  children: [
                    Expanded(
                      child: _field(
                        'Due date',
                        InkWell(
                          onTap: () async {
                            final d = await showDatePicker(
                              context: ctx,
                              initialDate: due ?? DateTime.now().add(const Duration(days: 30)),
                              firstDate: DateTime(2024),
                              lastDate: DateTime(2035),
                            );
                            if (d != null) setSheet(() => due = d);
                          },
                          child: InputDecorator(
                            decoration: _boxDec('mm/dd/yyyy', suffix: const Icon(Icons.calendar_today, size: 17)),
                            child: Text(
                              due != null ? DateFormat('MM/dd/yyyy').format(due!) : 'mm/dd/yyyy',
                              style: TextStyle(color: due != null ? Colors.black87 : Colors.black38, fontSize: 14),
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: _field(
                        '%',
                        TextField(
                          controller: pctCtrl,
                          keyboardType: TextInputType.number,
                          onChanged: (v) {
                            final p = double.tryParse(v.trim()) ?? 0;
                            if (contractVal > 0) {
                              amtCtrl.text = (contractVal * p / 100).round().toString();
                            }
                          },
                          decoration: _boxDec('0'),
                        ),
                      ),
                    ),
                  ],
                ),
                _field(
                  'Amount',
                  TextField(
                    controller: amtCtrl,
                    keyboardType: TextInputType.number,
                    decoration: _boxDec('₹ Amount'),
                  ),
                ),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: curIdx > 0
                            ? () {
                                setState(saveCurrent);
                                setSheet(() {
                                  curIdx -= 1;
                                  loadCtrls(curIdx, nameCtrl, pctCtrl, amtCtrl);
                                  due = _paymentStages[curIdx]['due'] as DateTime?;
                                });
                              }
                            : null,
                        icon: const Icon(Icons.chevron_left, size: 18),
                        label: const Text('Previous'),
                        style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 12)),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.outlined(
                      tooltip: 'Duplicate',
                      icon: const Icon(Icons.copy, size: 18),
                      onPressed: () {
                        setState(() {
                          saveCurrent();
                          _paymentStages.insert(curIdx + 1, {
                            'name': nameCtrl.text.trim(),
                            'pct': pctCtrl.text.trim(),
                            'amt': amtCtrl.text.trim(),
                            'due': due,
                          });
                        });
                        setSheet(() {
                          curIdx += 1;
                          loadCtrls(curIdx, nameCtrl, pctCtrl, amtCtrl);
                          due = _paymentStages[curIdx]['due'] as DateTime?;
                        });
                      },
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: FilledButton.icon(
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFF181614),
                          foregroundColor: const Color(0xFFFCD34D),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                        onPressed: () {
                          setState(() {
                            saveCurrent();
                            _paymentStages.add({'name': '', 'due': null, 'pct': '', 'amt': ''});
                          });
                          setSheet(() {
                            curIdx = _paymentStages.length - 1;
                            loadCtrls(curIdx, nameCtrl, pctCtrl, amtCtrl);
                            due = null;
                          });
                        },
                        icon: const Icon(Icons.add, size: 18),
                        label: const Text('Add another'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                OutlinedButton(
                  style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 13)),
                  onPressed: () {
                    setState(saveCurrent);
                    Navigator.pop(ctx);
                  },
                  child: const Text('Done', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.black87)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _editEstimateSheet(int? idx) async {
    final existing = idx != null ? _estimateLines[idx] : <String, dynamic>{'item': '', 'unit': 'sq.ft', 'qty': '1', 'rate': '0'};
    final itemCtrl = TextEditingController(text: existing['item']?.toString() ?? '');
    final unitCtrl = TextEditingController(text: existing['unit']?.toString() ?? 'sq.ft');
    final qtyCtrl = TextEditingController(text: existing['qty']?.toString() ?? '1');
    final rateCtrl = TextEditingController(text: existing['rate']?.toString() ?? '0');

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => Padding(
        padding: EdgeInsets.fromLTRB(20, 20, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(idx == null ? 'Add Estimate Line' : 'Edit Estimate Line', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            TextField(controller: itemCtrl, decoration: _boxDec('Item name (e.g. Earthwork / RCC)')),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(child: TextField(controller: unitCtrl, decoration: _boxDec('Unit'))),
                const SizedBox(width: 8),
                Expanded(child: TextField(controller: qtyCtrl, keyboardType: TextInputType.number, decoration: _boxDec('Qty'))),
                const SizedBox(width: 8),
                Expanded(child: TextField(controller: rateCtrl, keyboardType: TextInputType.number, decoration: _boxDec('Rate ₹'))),
              ],
            ),
            const SizedBox(height: 14),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614), foregroundColor: const Color(0xFFFCD34D)),
              onPressed: () {
                if (itemCtrl.text.trim().isEmpty) return;
                final line = {'item': itemCtrl.text.trim(), 'unit': unitCtrl.text.trim(), 'qty': qtyCtrl.text.trim(), 'rate': rateCtrl.text.trim()};
                setState(() {
                  if (idx == null) {
                    _estimateLines.add(line);
                  } else {
                    _estimateLines[idx] = line;
                  }
                });
                Navigator.pop(ctx);
              },
              child: const Text('Save Line'),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _save() async {
    if (_nameCtrl.text.trim().isEmpty) {
      setState(() => _err = 'Project name is required.');
      return;
    }
    if (_selectedCustomerId == null) {
      setState(() => _err = 'Please select a Client.');
      return;
    }
    setState(() {
      _saving = true;
      _err = null;
    });
    try {
      final estSummary = _estimateLines
          .where((l) => (l['item'] ?? '').toString().trim().isNotEmpty)
          .map((l) => '${l['item']} (${l['qty']} ${l['unit']} @ ₹${l['rate']})')
          .join('; ');
      final fullDesc = [
        if (_codeCtrl.text.trim().isNotEmpty) 'Ref Code: ${_codeCtrl.text.trim()}',
        if (_areaCtrl.text.trim().isNotEmpty) 'Built-up Area: ${_areaCtrl.text.trim()} sq.ft',
        if (_notesCtrl.text.trim().isNotEmpty) _notesCtrl.text.trim(),
        if (estSummary.isNotEmpty) 'Estimate: $estSummary',
      ].join(' | ');

      final created = await widget.api.createProject({
        'projectName': _nameCtrl.text.trim(),
        'customerId': _selectedCustomerId,
        'projectCategory': _type.isEmpty ? 'Residential' : _type,
        'city': _locCtrl.text.trim().isNotEmpty ? _locCtrl.text.trim() : null,
        'siteAddress': _addrCtrl.text.trim().isNotEmpty ? _addrCtrl.text.trim() : null,
        'description': fullDesc.isNotEmpty ? fullDesc : null,
        'startDate': _startDate != null ? DateFormat('yyyy-MM-dd').format(_startDate!) : null,
        'targetCompletionDate': _plannedFinish != null ? DateFormat('yyyy-MM-dd').format(_plannedFinish!) : null,
        'contractValue': double.tryParse(_contractCtrl.text.trim()) ?? 0,
        'approvedBudget': double.tryParse(_costCtrl.text.trim()) ?? 0,
      });

      final projectId = created['id']?.toString() ?? '';
      if (projectId.isNotEmpty) {
        int order = 1;
        for (final st in _paymentStages) {
          final stName = (st['name'] ?? '').toString().trim();
          if (stName.isEmpty) continue;
          final due = st['due'] as DateTime?;
          await widget.api.addProjectStage(projectId, {
            'stageOrder': order++,
            'name': stName,
            'description': 'Payment milestone (${st['pct'] ?? 0}%)',
            'plannedEnd': due != null ? DateFormat('yyyy-MM-dd').format(due) : null,
          });
        }
      }
      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (mounted) {
        setState(() {
          _saving = false;
          _err = e.toString().replaceFirst('Exception: ', '');
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final contractVal = double.tryParse(_contractCtrl.text.trim()) ?? 0;
    final stagesTotal = _paymentStages.fold<double>(
      0,
      (s, st) => s + contractVal * ((double.tryParse((st['pct'] ?? '0').toString()) ?? 0) / 100),
    );

    return Scaffold(
      backgroundColor: const Color(0xFFF3EFE8),
      appBar: AppBar(
        backgroundColor: const Color(0xFF181614),
        foregroundColor: Colors.white,
        title: const Text('New project', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 14),
        decoration: const BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: Color(0xFFF59E0B), width: 1.5)),
        ),
        child: SafeArea(
          top: false,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                _saving ? 'Saving...' : 'Not saved yet',
                style: const TextStyle(color: Colors.black54, fontSize: 13, fontWeight: FontWeight.w500),
              ),
              FilledButton.icon(
                onPressed: _saving ? null : _save,
                icon: const Icon(Icons.save_outlined, size: 18),
                label: Text(_saving ? 'Saving...' : 'Save', style: const TextStyle(fontWeight: FontWeight.bold)),
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFF181614),
                  foregroundColor: const Color(0xFFFCD34D),
                  padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
            ],
          ),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_err != null)
              Container(
                padding: const EdgeInsets.all(12),
                margin: const EdgeInsets.only(bottom: 12),
                decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(12)),
                child: Text(_err!, style: TextStyle(color: Colors.red.shade800, fontSize: 13)),
              ),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.black12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _field('Project code', TextField(controller: _codeCtrl, decoration: _boxDec('Auto or custom code'))),
                  _field('Project name *', TextField(controller: _nameCtrl, decoration: _boxDec('Enter project name'))),
                  _field(
                    'Client *',
                    DropdownButtonFormField<String>(
                      initialValue: _selectedCustomerId,
                      decoration: _boxDec('Select client'),
                      items: _customers
                          .map((c) {
                            final m = c as Map<String, dynamic>;
                            return DropdownMenuItem(
                              value: m['id']?.toString(),
                              child: Text('${m['name']} (${m['phone']})', overflow: TextOverflow.ellipsis),
                            );
                          })
                          .toList(),
                      onChanged: (v) => setState(() => _selectedCustomerId = v),
                    ),
                  ),
                  _field('Location', TextField(controller: _locCtrl, decoration: _boxDec('e.g. Krishnagiri'))),
                  _field(
                    'Type',
                    DropdownButtonFormField<String>(
                      initialValue: _type.isEmpty ? null : _type,
                      hint: const Text('— choose —'),
                      decoration: _boxDec('— choose —'),
                      items: const ['Residential', 'Commercial', 'Renovation', 'Interior']
                          .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                          .toList(),
                      onChanged: (v) => setState(() => _type = v ?? 'Residential'),
                    ),
                  ),
                  _field(
                    'Status',
                    DropdownButtonFormField<String>(
                      initialValue: _status,
                      decoration: _boxDec('Open'),
                      items: const ['Open', 'IN_PROGRESS', 'COMPLETED']
                          .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                          .toList(),
                      onChanged: (v) => setState(() => _status = v ?? 'Open'),
                    ),
                  ),
                  _field(
                    'Start date',
                    InkWell(
                      onTap: () async {
                        final d = await showDatePicker(
                          context: context,
                          initialDate: _startDate ?? DateTime.now(),
                          firstDate: DateTime(2024),
                          lastDate: DateTime(2032),
                        );
                        if (d != null) setState(() => _startDate = d);
                      },
                      child: InputDecorator(
                        decoration: _boxDec('mm/dd/yyyy', suffix: const Icon(Icons.calendar_today, size: 18)),
                        child: Text(
                          _startDate != null ? DateFormat('MM/dd/yyyy').format(_startDate!) : 'mm/dd/yyyy',
                          style: TextStyle(color: _startDate != null ? Colors.black87 : Colors.black38),
                        ),
                      ),
                    ),
                  ),
                  _field(
                    'Planned finish',
                    InkWell(
                      onTap: () async {
                        final d = await showDatePicker(
                          context: context,
                          initialDate: _plannedFinish ?? DateTime.now().add(const Duration(days: 180)),
                          firstDate: DateTime(2024),
                          lastDate: DateTime(2035),
                        );
                        if (d != null) setState(() => _plannedFinish = d);
                      },
                      child: InputDecorator(
                        decoration: _boxDec('mm/dd/yyyy', suffix: const Icon(Icons.calendar_today, size: 18)),
                        child: Text(
                          _plannedFinish != null ? DateFormat('MM/dd/yyyy').format(_plannedFinish!) : 'mm/dd/yyyy',
                          style: TextStyle(color: _plannedFinish != null ? Colors.black87 : Colors.black38),
                        ),
                      ),
                    ),
                  ),
                  _field('Built-up area (sq ft)', TextField(controller: _areaCtrl, keyboardType: TextInputType.number, decoration: _boxDec('e.g. 1800'))),
                  _field(
                    'Contract value',
                    TextField(
                      controller: _contractCtrl,
                      keyboardType: TextInputType.number,
                      onChanged: (_) => setState(() {}),
                      decoration: _boxDec('₹ Amount'),
                    ),
                  ),
                  _field('Estimated cost', TextField(controller: _costCtrl, keyboardType: TextInputType.number, decoration: _boxDec('₹ Amount'))),
                  _field('Site address', TextField(controller: _addrCtrl, maxLines: 2, decoration: _boxDec('Full site address'))),
                  _field('Notes', TextField(controller: _notesCtrl, maxLines: 2, decoration: _boxDec('Any special notes'))),
                ],
              ),
            ),
            const SizedBox(height: 16),
            // Payment stages card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.black12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Payment stages • ${_paymentStages.length} lines',
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                      OutlinedButton.icon(
                        onPressed: () {
                          setState(() => _paymentStages.add({'name': '', 'due': null, 'pct': '', 'amt': ''}));
                          _editStageSheet(_paymentStages.length - 1);
                        },
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Add line'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  ..._paymentStages.asMap().entries.map((e) {
                    final idx = e.key;
                    final st = e.value;
                    final name = (st['name'] ?? '').toString().trim();
                    final pct = (st['pct'] ?? '').toString().trim();
                    return InkWell(
                      onTap: () => _editStageSheet(idx),
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.black12),
                        ),
                        child: Row(
                          children: [
                            CircleAvatar(
                              radius: 13,
                              backgroundColor: Colors.grey.shade200,
                              child: Text('${idx + 1}', style: const TextStyle(fontSize: 12, color: Colors.black87, fontWeight: FontWeight.bold)),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                name.isEmpty ? 'Tap to fill this line' : '$name${pct.isNotEmpty ? ' • $pct%' : ''}',
                                style: TextStyle(
                                  fontSize: 14,
                                  color: name.isEmpty ? Colors.black54 : Colors.black87,
                                  fontWeight: name.isEmpty ? FontWeight.normal : FontWeight.w600,
                                ),
                              ),
                            ),
                            const Icon(Icons.edit_outlined, size: 18, color: Colors.black45),
                          ],
                        ),
                      ),
                    );
                  }),
                  OutlinedButton.icon(
                    onPressed: () {
                      setState(() => _paymentStages.add({'name': '', 'due': null, 'pct': '', 'amt': ''}));
                      _editStageSheet(_paymentStages.length - 1);
                    },
                    icon: const Icon(Icons.add, size: 16),
                    label: const Text('Add line'),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    decoration: BoxDecoration(color: Colors.grey.shade100, borderRadius: BorderRadius.circular(10)),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${_paymentStages.length} lines', style: const TextStyle(fontSize: 12, color: Colors.black54)),
                        Text(NumberFormat('#,##,##0.00', 'en_IN').format(stagesTotal),
                            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            // Estimate card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.black12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Estimate', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                      OutlinedButton.icon(
                        onPressed: () => _editEstimateSheet(null),
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Add line'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  if (_estimateLines.isEmpty)
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: 20),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.black12),
                      ),
                      child: const Text('No lines yet — tap "Add line"',
                          textAlign: TextAlign.center, style: TextStyle(color: Colors.black45, fontSize: 13)),
                    )
                  else
                    ..._estimateLines.asMap().entries.map((e) {
                      final idx = e.key;
                      final l = e.value;
                      return ListTile(
                        dense: true,
                        title: Text(l['item'].toString(), style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: Text('${l['qty']} ${l['unit']} @ ₹${l['rate']}'),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline, color: Colors.redAccent, size: 18),
                          onPressed: () => setState(() => _estimateLines.removeAt(idx)),
                        ),
                      );
                    }),
                ],
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }
}
