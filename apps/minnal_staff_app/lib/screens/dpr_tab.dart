import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_client.dart';

class DprTab extends StatefulWidget {
  final StaffApiClient api;
  const DprTab({super.key, required this.api});

  @override
  State<DprTab> createState() => _DprTabState();
}

class _DprTabState extends State<DprTab> {
  List<dynamic> _reports = [];
  final Map<String, List<dynamic>> _photosByReport = {};
  bool _loading = true;
  DateTime? _filterDate;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listSiteReports();
      final Map<String, List<dynamic>> photoMap = {};
      for (final r in list.take(30)) {
        final id = (r as Map<String, dynamic>)['id']?.toString() ?? '';
        if (id.isNotEmpty) {
          photoMap[id] = await widget.api.listReportPhotos(id);
        }
      }
      if (mounted) {
        setState(() {
          _reports = list;
          _photosByReport
            ..clear()
            ..addAll(photoMap);
        });
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _openProofSheet({required bool isMorning}) async {
    final sites = await widget.api.listSites();
    if (!mounted) return;
    if (sites.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('No sites found. Create a site first.')),
      );
      return;
    }

    Map<String, dynamic> selectedSite = sites.first as Map<String, dynamic>;
    final workersCtrl = TextEditingController(text: '10');
    final summaryCtrl = TextEditingController();
    Uint8List? photoBytes;
    String? photoName;
    String? errMsg;
    bool saving = false;
    final todayStr = DateFormat('yyyy-MM-dd').format(DateTime.now());

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(22))),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Padding(
          padding: EdgeInsets.fromLTRB(20, 20, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  isMorning ? '☀️ Morning Workforce Proof' : '🌙 Evening Work Completed Proof',
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 4),
                Text(
                  isMorning
                      ? 'Enter how many workers arrived today & upload site photo proof.'
                      : 'Upload evening site photos & work completed summary before checkout.',
                  style: const TextStyle(fontSize: 12, color: Colors.black54),
                ),
                const SizedBox(height: 12),
                if (errMsg != null)
                  Container(
                    padding: const EdgeInsets.all(10),
                    margin: const EdgeInsets.only(bottom: 10),
                    decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(10)),
                    child: Text(errMsg!, style: TextStyle(color: Colors.red.shade800, fontSize: 12)),
                  ),
                DropdownButtonFormField<Map<String, dynamic>>(
                  initialValue: selectedSite,
                  items: sites
                      .map((s) => DropdownMenuItem(
                            value: s as Map<String, dynamic>,
                            child: Text((s)['siteName'] ?? 'Site'),
                          ))
                      .toList(),
                  onChanged: (v) => setSheet(() => selectedSite = v!),
                  decoration: const InputDecoration(labelText: 'Select Site', border: OutlineInputBorder()),
                ),
                const SizedBox(height: 10),
                if (isMorning) ...[
                  TextField(
                    controller: workersCtrl,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Total Workers Today *',
                      prefixIcon: Icon(Icons.groups),
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 10),
                ],
                TextField(
                  controller: summaryCtrl,
                  maxLines: 2,
                  decoration: InputDecoration(
                    labelText: isMorning ? 'Morning Plan / Shift Note (Optional)' : 'Work Completed Today *',
                    hintText: isMorning ? 'e.g. Masonry & footing steel work started' : 'e.g. 60% brickwork & lintel shuttering completed',
                    border: const OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 10),
                OutlinedButton.icon(
                  onPressed: () async {
                    final picked = await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 85);
                    if (picked != null) {
                      final b = await picked.readAsBytes();
                      setSheet(() {
                        photoBytes = b;
                        photoName = picked.name.contains('.') ? picked.name : 'site_proof.jpg';
                      });
                    }
                  },
                  icon: Icon(photoBytes == null ? Icons.add_a_photo : Icons.check_circle, color: photoBytes == null ? null : Colors.green),
                  label: Text(
                    photoBytes == null
                        ? (isMorning ? 'Upload Morning Photo Proof *' : 'Upload Evening Completion Photo *')
                        : 'Photo Selected ✓ ($photoName)',
                  ),
                ),
                if (photoBytes != null) ...[
                  const SizedBox(height: 8),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.memory(photoBytes!, height: 130, fit: BoxFit.cover),
                  ),
                ],
                const SizedBox(height: 14),
                FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF181614),
                    foregroundColor: const Color(0xFFFCD34D),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  onPressed: saving
                      ? null
                      : () async {
                          if (!isMorning && summaryCtrl.text.trim().isEmpty) {
                            setSheet(() => errMsg = 'Please enter today\'s completed work summary.');
                            return;
                          }
                          if (photoBytes == null) {
                            setSheet(() => errMsg = 'Photo proof is mandatory.');
                            return;
                          }
                          setSheet(() {
                            saving = true;
                            errMsg = null;
                          });
                          try {
                            final workers = int.tryParse(workersCtrl.text.trim()) ?? 0;
                            final summaryText = summaryCtrl.text.trim().isNotEmpty
                                ? summaryCtrl.text.trim()
                                : (isMorning ? 'Morning attendance: $workers workers on site' : 'Evening work completed');
                            final created = await widget.api.createSiteReport({
                              'projectId': selectedSite['projectId'],
                              'siteId': selectedSite['id'],
                              'reportDate': todayStr,
                              'workSummary': summaryText,
                              'workforceCount': workers,
                            });
                            final caption = isMorning ? 'MORNING: $workers Workers Present' : 'EVENING: Work Completed';
                            await widget.api.uploadReportPhoto(
                              created['id'].toString(),
                              photoBytes!,
                              photoName ?? 'proof.jpg',
                              caption: caption,
                            );
                            if (ctx.mounted) Navigator.pop(ctx);
                            _load();
                            if (mounted) {
                              final siteName = selectedSite['siteName']?.toString() ?? 'Your Site';
                              final waMsg = isMorning
                                  ? 'Minnal Constructions - Morning Update ($todayStr)\nSite: $siteName\nWorkers Present: $workers\nNote: $summaryText\nOpen Customer App to view site photo proof!'
                                  : 'Minnal Constructions - Evening Update ($todayStr)\nSite: $siteName\nWork Completed: $summaryText\nOpen Customer App to view evening completion photos!';
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  duration: const Duration(seconds: 7),
                                  content: const Text('Proof uploaded & Client Alert sent!'),
                                  action: SnackBarAction(
                                    label: 'WhatsApp Client',
                                    textColor: const Color(0xFFFCD34D),
                                    onPressed: () {
                                      launchUrl(
                                        Uri.parse('https://wa.me/?text=${Uri.encodeComponent(waMsg)}'),
                                        mode: LaunchMode.externalApplication,
                                      );
                                    },
                                  ),
                                ),
                              );
                            }
                          } catch (e) {
                            setSheet(() {
                              saving = false;
                              errMsg = e.toString().replaceFirst('Exception: ', '');
                            });
                          }
                        },
                  child: Text(saving ? 'Uploading...' : (isMorning ? 'Submit Morning Proof' : 'Submit Evening Proof')),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filterStr = _filterDate != null ? DateFormat('yyyy-MM-dd').format(_filterDate!) : null;
    final filtered = filterStr == null
        ? _reports
        : _reports.where((r) => (r as Map<String, dynamic>)['reportDate']?.toString() == filterStr).toList();

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Expanded(
                  child: Text('Daily Site Updates & Proofs', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                ),
                OutlinedButton.icon(
                  onPressed: () async {
                    final picked = await showDatePicker(
                      context: context,
                      initialDate: _filterDate ?? DateTime.now(),
                      firstDate: DateTime(2024),
                      lastDate: DateTime.now().add(const Duration(days: 1)),
                    );
                    if (picked != null) setState(() => _filterDate = picked);
                  },
                  icon: const Icon(Icons.calendar_today, size: 16),
                  label: Text(filterStr ?? 'All Dates'),
                ),
                if (_filterDate != null)
                  IconButton(
                    icon: const Icon(Icons.close, size: 18),
                    onPressed: () => setState(() => _filterDate = null),
                  ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: FilledButton.icon(
                    onPressed: () => _openProofSheet(isMorning: true),
                    icon: const Icon(Icons.wb_sunny_outlined, size: 18),
                    label: const Text('Morning Proof'),
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF181614),
                      foregroundColor: const Color(0xFFFCD34D),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: FilledButton.icon(
                    onPressed: () => _openProofSheet(isMorning: false),
                    icon: const Icon(Icons.nights_stay_outlined, size: 18),
                    label: const Text('Evening Proof'),
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFFB86628),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            if (filtered.isEmpty && !_loading)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                child: Text(
                  filterStr != null ? 'No site updates found for $filterStr.' : 'No daily site reports yet.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.black54),
                ),
              ),
            ...filtered.map((r) {
              final rep = r as Map<String, dynamic>;
              final photos = _photosByReport[rep['id']?.toString() ?? ''] ?? [];
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.black12),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${rep['reportDate']} • 👷 ${rep['workforceCount']} Workers',
                            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFFB86628))),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(color: Colors.amber.shade50, borderRadius: BorderRadius.circular(10)),
                          child: Text(rep['status'] ?? '', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(rep['workSummary'] ?? '', style: const TextStyle(fontSize: 14)),
                    if (photos.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      SizedBox(
                        height: 120,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          itemCount: photos.length,
                          separatorBuilder: (_, _) => const SizedBox(width: 8),
                          itemBuilder: (_, idx) {
                            final ph = photos[idx] as Map<String, dynamic>;
                            final cap = ph['caption']?.toString() ?? '';
                            return Stack(
                              children: [
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(12),
                                  child: Image.network(
                                    widget.api.reportPhotoUrl(ph['id'].toString()),
                                    width: 150,
                                    height: 120,
                                    fit: BoxFit.cover,
                                  ),
                                ),
                                if (cap.isNotEmpty)
                                  Positioned(
                                    left: 6,
                                    right: 6,
                                    bottom: 6,
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(color: Colors.black54, borderRadius: BorderRadius.circular(6)),
                                      child: Text(cap,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(color: Colors.white, fontSize: 10)),
                                    ),
                                  ),
                              ],
                            );
                          },
                        ),
                      ),
                    ],
                  ],
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
