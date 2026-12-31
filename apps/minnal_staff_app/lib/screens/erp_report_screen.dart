import 'package:flutter/material.dart';
import '../services/api_client.dart';

class ErpReportScreen extends StatefulWidget {
  final StaffApiClient api;
  final String reportKey;
  final String title;

  const ErpReportScreen({
    super.key,
    required this.api,
    required this.reportKey,
    required this.title,
  });

  @override
  State<ErpReportScreen> createState() => _ErpReportScreenState();
}

class _ErpReportScreenState extends State<ErpReportScreen> {
  Map<String, dynamic>? _report;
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
      final res = await widget.api.getErpReport(widget.reportKey);
      if (mounted) setState(() => _report = res);
    } catch (e) {
      if (mounted) setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cols = ((_report?['columns'] as List<dynamic>?) ?? []).map((e) => e.toString()).toList();
    final rows = ((_report?['rows'] as List<dynamic>?) ?? [])
        .map((r) => (r as List<dynamic>).map((c) => c.toString()).toList())
        .toList();
    final summary = (_report?['summary'] as List<dynamic>?) ?? [];

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title),
        backgroundColor: const Color(0xFF181614),
        foregroundColor: Colors.white,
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
            if (summary.isNotEmpty) ...[
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: summary.map((s) {
                  final sm = s as Map<String, dynamic>;
                  return Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: const Color(0xFF181614),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text((sm['label'] ?? '').toString(), style: const TextStyle(color: Colors.white60, fontSize: 10, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 2),
                        Text((sm['value'] ?? '').toString(), style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 15, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 14),
            ],
            if (!_loading && rows.isEmpty)
              const Padding(
                padding: EdgeInsets.all(32),
                child: Text('No data available for this report yet.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              )
            else if (cols.isNotEmpty)
              Card(
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                clipBehavior: Clip.antiAlias,
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    headingRowColor: WidgetStateProperty.all(const Color(0xFFFAF9F7)),
                    columns: cols.map((c) => DataColumn(label: Text(c, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)))).toList(),
                    rows: rows
                        .map((r) => DataRow(cells: r.map((cell) => DataCell(Text(cell, style: const TextStyle(fontSize: 12)))).toList()))
                        .toList(),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
