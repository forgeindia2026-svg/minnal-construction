import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';

class ErpRecordsScreen extends StatefulWidget {
  final StaffApiClient api;
  final String recordType;
  final String title;
  final String titleLabel;
  final String codeLabel;
  final String subtitleLabel;
  final String? amountLabel;
  final bool showProject;

  const ErpRecordsScreen({
    super.key,
    required this.api,
    required this.recordType,
    required this.title,
    this.titleLabel = 'Name *',
    this.codeLabel = 'Code / Ref',
    this.subtitleLabel = 'Details',
    this.amountLabel,
    this.showProject = false,
  });

  @override
  State<ErpRecordsScreen> createState() => _ErpRecordsScreenState();
}

class _ErpRecordsScreenState extends State<ErpRecordsScreen> {
  List<dynamic> _items = [];
  List<dynamic> _projects = [];
  bool _loading = true;
  String? _error;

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
      final projs = widget.showProject
          ? await widget.api.listProjects().catchError((_) => <dynamic>[])
          : <dynamic>[];
      final data = await widget.api.listErpRecords(widget.recordType);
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
    final titleCtrl = TextEditingController();
    final codeCtrl = TextEditingController();
    final subCtrl = TextEditingController();
    final amtCtrl = TextEditingController();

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
                Text('Add ${widget.title}', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                if (widget.showProject) ...[
                  DropdownButtonFormField<String?>(
                    initialValue: projectId,
                    decoration: const InputDecoration(
                      labelText: 'Project (Optional)',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                    items: [
                      const DropdownMenuItem<String?>(value: null, child: Text('General / All')),
                      ..._projects.map((p) {
                        final pm = p as Map<String, dynamic>;
                        return DropdownMenuItem<String?>(
                          value: pm['id'].toString(),
                          child: Text('${pm['projectName']}', overflow: TextOverflow.ellipsis),
                        );
                      }),
                    ],
                    onChanged: (v) => setModalState(() => projectId = v),
                  ),
                  const SizedBox(height: 10),
                ],
                TextField(
                  controller: titleCtrl,
                  decoration: InputDecoration(labelText: widget.titleLabel, border: const OutlineInputBorder(), isDense: true),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: codeCtrl,
                        decoration: InputDecoration(labelText: widget.codeLabel, border: const OutlineInputBorder(), isDense: true),
                      ),
                    ),
                    if (widget.amountLabel != null) ...[
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextField(
                          controller: amtCtrl,
                          keyboardType: const TextInputType.numberWithOptions(decimal: true),
                          decoration: InputDecoration(labelText: widget.amountLabel, border: const OutlineInputBorder(), isDense: true),
                        ),
                      ),
                    ],
                  ],
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: subCtrl,
                  decoration: InputDecoration(labelText: widget.subtitleLabel, border: const OutlineInputBorder(), isDense: true),
                ),
                const SizedBox(height: 16),
                FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614), padding: const EdgeInsets.symmetric(vertical: 14)),
                  onPressed: () async {
                    if (titleCtrl.text.trim().isEmpty) return;
                    try {
                      await widget.api.createErpRecord({
                        'projectId': ?projectId,
                        'recordType': widget.recordType,
                        'title': titleCtrl.text.trim(),
                        if (codeCtrl.text.trim().isNotEmpty) 'code': codeCtrl.text.trim(),
                        if (subCtrl.text.trim().isNotEmpty) 'subtitle': subCtrl.text.trim(),
                        if (amtCtrl.text.trim().isNotEmpty) 'amount': double.tryParse(amtCtrl.text.trim()) ?? 0,
                      });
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
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title),
        backgroundColor: const Color(0xFF181614),
        foregroundColor: Colors.white,
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openAddSheet,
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
            if (!_loading && _items.isEmpty)
              Padding(
                padding: const EdgeInsets.all(32),
                child: Text('No ${widget.title.toLowerCase()} yet.', textAlign: TextAlign.center, style: const TextStyle(color: Colors.black54)),
              ),
            ..._items.map((raw) {
              final m = raw as Map<String, dynamic>;
              final code = (m['code'] ?? '').toString();
              final sub = (m['subtitle'] ?? '').toString();
              final amt = ((m['amount'] as num?) ?? 0).toDouble();
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                child: ListTile(
                  title: Text((m['title'] ?? '').toString(), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  subtitle: Text(
                    [if (code.isNotEmpty) code, if (sub.isNotEmpty) sub, if (widget.showProject) (m['projectName'] ?? '').toString()].join(' • '),
                    style: const TextStyle(fontSize: 12),
                  ),
                  trailing: widget.amountLabel != null
                      ? Text(_inr(amt), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14))
                      : IconButton(
                          icon: const Icon(Icons.delete_outline, color: Colors.red, size: 20),
                          onPressed: () async {
                            await widget.api.deleteErpRecord(m['id'].toString());
                            _load();
                          },
                        ),
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
