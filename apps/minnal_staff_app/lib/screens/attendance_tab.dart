import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_client.dart';

class AttendanceTab extends StatefulWidget {
  final StaffApiClient api;
  const AttendanceTab({super.key, required this.api});

  @override
  State<AttendanceTab> createState() => _AttendanceTabState();
}

class _AttendanceTabState extends State<AttendanceTab> {
  Map<String, dynamic>? _myActive;
  List<dynamic> _todayList = [];
  List<dynamic> _employees = [];
  bool _busy = false;
  String? _statusMsg;
  Timer? _pingTimer;
  String _search = '';
  String _filter = 'ALL'; // ALL, PRESENT, ON_DUTY, HALF_DAY, ABSENT

  File? _capturedPhoto;
  Position? _capturedPos;
  String? _capturedPlace;
  final Map<String, String> _placeCache = {};
  DateTime _selectedDate = DateTime.now();

  bool get _isAdmin {
    final roles = ((widget.api.currentUser?['roles'] as List<dynamic>?) ?? []).map((e) => e.toString()).toList();
    return roles.contains('SUPER_ADMIN') || roles.contains('ADMIN');
  }

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _pingTimer?.cancel();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final active = _isAdmin ? null : await widget.api.getMyActiveAttendance();
      final dateStr = DateFormat('yyyy-MM-dd').format(_selectedDate);
      List<dynamic> list = [];
      List<dynamic> emps = [];
      try {
        list = await widget.api.listAttendance(dateStr);
        emps = await widget.api.listEmployees();
      } catch (_) {}
      if (!mounted) return;
      setState(() {
        _myActive = active;
        _todayList = list;
        _employees = emps;
      });
      for (final item in list) {
        final rec = item as Map<String, dynamic>;
        final lat = (rec['lastLat'] as num?)?.toDouble();
        final lng = (rec['lastLng'] as num?)?.toDouble();
        if (lat != null && lng != null) {
          final key = '${lat.toStringAsFixed(4)},${lng.toStringAsFixed(4)}';
          if (!_placeCache.containsKey(key)) {
            widget.api.reverseGeocode(lat, lng).then((name) {
              if (mounted) setState(() => _placeCache[key] = name);
            });
          }
        }
      }
      _syncTrackingTimer();
    } catch (e) {
      if (mounted) setState(() => _statusMsg = e.toString().replaceFirst('Exception: ', ''));
    }
  }

  void _syncTrackingTimer() {
    _pingTimer?.cancel();
    if (_myActive != null && _myActive!['status'] == 'CHECKED_IN') {
      _pingTimer = Timer.periodic(const Duration(seconds: 45), (_) async {
        try {
          final pos = await _getGps();
          await widget.api.sendLocationPing(
            _myActive!['id'].toString(),
            pos.latitude,
            pos.longitude,
            pos.accuracy,
          );
          if (mounted) _load();
        } catch (_) {}
      });
    }
  }

  Future<Position> _getGps() async {
    bool enabled = await Geolocator.isLocationServiceEnabled();
    if (!enabled) throw Exception('Please turn ON GPS / Location on your phone.');
    LocationPermission perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied) {
      perm = await Geolocator.requestPermission();
    }
    if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
      throw Exception('Location permission is required.');
    }
    return Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(accuracy: LocationAccuracy.high),
    );
  }

  Future<void> _capturePhotoAndGps() async {
    setState(() {
      _busy = true;
      _statusMsg = null;
    });
    try {
      final picker = ImagePicker();
      final picked = await picker.pickImage(source: ImageSource.camera, imageQuality: 80, maxWidth: 1080);
      if (picked == null) {
        setState(() => _busy = false);
        return;
      }
      final pos = await _getGps();
      final place = await widget.api.reverseGeocode(pos.latitude, pos.longitude);
      setState(() {
        _capturedPhoto = File(picked.path);
        _capturedPos = pos;
        _capturedPlace = place;
        _statusMsg = 'Photo & GPS ready: $place';
      });
    } catch (e) {
      setState(() => _statusMsg = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _confirmCheckIn() async {
    if (_capturedPhoto == null || _capturedPos == null) return;
    setState(() => _busy = true);
    try {
      await widget.api.checkInWithPhoto(
        photo: _capturedPhoto!,
        latitude: _capturedPos!.latitude,
        longitude: _capturedPos!.longitude,
        accuracyMeters: _capturedPos!.accuracy,
        placeName: _capturedPlace,
      );
      setState(() {
        _capturedPhoto = null;
        _capturedPos = null;
        _capturedPlace = null;
        _statusMsg = 'Checked In! Live GPS tracking started.';
      });
      await _load();
    } catch (e) {
      setState(() => _statusMsg = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _checkOutFlow() async {
    if (_myActive == null) return;
    setState(() {
      _busy = true;
      _statusMsg = null;
    });
    try {
      final picker = ImagePicker();
      final picked = await picker.pickImage(source: ImageSource.camera, imageQuality: 80, maxWidth: 1080);
      if (picked == null) {
        setState(() => _busy = false);
        return;
      }
      final pos = await _getGps();
      final place = await widget.api.reverseGeocode(pos.latitude, pos.longitude);
      await widget.api.checkOutWithPhoto(
        attendanceId: _myActive!['id'].toString(),
        photo: File(picked.path),
        latitude: pos.latitude,
        longitude: pos.longitude,
        placeName: place,
      );
      setState(() => _statusMsg = 'Checked Out at $place. Tracking stopped.');
      await _load();
    } catch (e) {
      setState(() => _statusMsg = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _openMap(double lat, double lng) async {
    final uri = Uri.parse('https://www.google.com/maps?q=$lat,$lng');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  Future<void> _viewPhoto(String attendanceId, String type, String title) async {
    final url = '${widget.api.baseUrl}/attendance/$attendanceId/photo/$type';
    await showDialog(
      context: context,
      builder: (ctx) => Dialog(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              color: const Color(0xFF181614),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(child: Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13))),
                  IconButton(icon: const Icon(Icons.close, color: Colors.white), onPressed: () => Navigator.pop(ctx)),
                ],
              ),
            ),
            Image.network(
              url,
              headers: {if (widget.api.accessToken != null) 'Authorization': 'Bearer ${widget.api.accessToken}'},
              fit: BoxFit.contain,
              errorBuilder: (_, _, _) => const Padding(padding: EdgeInsets.all(24), child: Text('Photo unavailable')),
            ),
          ],
        ),
      ),
    );
  }

  String _fmtTime(dynamic iso) {
    if (iso == null) return '—';
    try {
      return DateFormat('hh:mm a').format(DateTime.parse(iso.toString()).toLocal());
    } catch (_) {
      return '—';
    }
  }

  String _fmtDur(dynamic mins) {
    final m = (mins is num) ? mins.toInt() : 0;
    return '${m ~/ 60}h ${m % 60}m';
  }

  @override
  Widget build(BuildContext context) {
    final active = _myActive;
    final rows = <Map<String, dynamic>>[];
    final seenEmpIds = <String>{};
    for (final item in _todayList) {
      final rec = item as Map<String, dynamic>;
      if (rec['employeeId'] != null) seenEmpIds.add(rec['employeeId'].toString());
      final mins = (rec['workedMinutes'] as num?)?.toInt() ?? 0;
      final st = rec['status'] == 'CHECKED_IN' ? 'ON_DUTY' : (mins < 240 ? 'HALF_DAY' : 'PRESENT');
      rows.add({...rec, '_rosterStatus': st, '_isAbsent': false});
    }
    for (final e in _employees) {
      final emp = e as Map<String, dynamic>;
      if (emp['status'] == 'ACTIVE' && !seenEmpIds.contains(emp['id'].toString())) {
        rows.add({
          'personName': emp['fullName'],
          'roleLabel': emp['designation'],
          'projectName': emp['assignedProjectName'],
          '_rosterStatus': 'ABSENT',
          '_isAbsent': true,
        });
      }
    }

    final presentCount = rows.where((r) => r['_rosterStatus'] == 'PRESENT' || r['_rosterStatus'] == 'ON_DUTY').length;
    final halfDayCount = rows.where((r) => r['_rosterStatus'] == 'HALF_DAY').length;
    final absentCount = rows.where((r) => r['_rosterStatus'] == 'ABSENT').length;

    final filtered = rows.where((r) {
      final rs = r['_rosterStatus'].toString();
      if (_filter == 'PRESENT' && rs != 'PRESENT' && rs != 'ON_DUTY') return false;
      if (_filter != 'ALL' && _filter != 'PRESENT' && rs != _filter) return false;
      if (_search.trim().isEmpty) return true;
      final q = _search.toLowerCase();
      return (r['personName']?.toString().toLowerCase().contains(q) ?? false) ||
          (r['roleLabel']?.toString().toLowerCase().contains(q) ?? false);
    }).toList();

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  _isAdmin ? 'Attendance & Live Monitor' : 'Attendance & Live GPS',
                  style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
              ),
              OutlinedButton.icon(
                onPressed: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _selectedDate,
                    firstDate: DateTime(2024),
                    lastDate: DateTime.now(),
                  );
                  if (picked != null) {
                    setState(() => _selectedDate = picked);
                    _load();
                  }
                },
                icon: const Icon(Icons.calendar_today, size: 14),
                label: Text(DateFormat('dd MMM').format(_selectedDate), style: const TextStyle(fontSize: 12)),
              ),
            ],
          ),
          const SizedBox(height: 12),

          if (!_isAdmin) ...[
          // My Duty Card (only for Site Managers / Engineers / Staff)
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: const Color(0xFF181614),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      active != null ? Icons.sensors : Icons.my_location,
                      color: active != null ? Colors.greenAccent : const Color(0xFFF59E0B),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        active != null ? 'ON DUTY • LIVE GPS ON' : 'NOT CHECKED IN',
                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                if (active == null) ...[
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: _busy ? null : _capturePhotoAndGps,
                      icon: const Icon(Icons.camera_alt),
                      label: Text(_busy ? 'Detecting GPS...' : '1. Take Selfie Photo + GPS'),
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFFF59E0B),
                        foregroundColor: Colors.black,
                      ),
                    ),
                  ),
                  if (_capturedPhoto != null) ...[
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: Image.file(_capturedPhoto!, height: 170, width: double.infinity, fit: BoxFit.cover),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '📍 $_capturedPlace (${_capturedPos?.latitude.toStringAsFixed(4)}, ${_capturedPos?.longitude.toStringAsFixed(4)})',
                      style: const TextStyle(color: Colors.amberAccent, fontSize: 12),
                    ),
                    const SizedBox(height: 10),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton.icon(
                        onPressed: _busy ? null : _confirmCheckIn,
                        icon: const Icon(Icons.login),
                        label: const Text('2. Confirm Check-In'),
                        style: FilledButton.styleFrom(backgroundColor: Colors.green),
                      ),
                    ),
                  ],
                ] else ...[
                  Text(
                    'Pings recorded: ${active['pingCount'] ?? 0} • Auto-tracking every 45s',
                    style: const TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: _busy ? null : _checkOutFlow,
                      icon: const Icon(Icons.logout),
                      label: Text(_busy ? 'Processing...' : 'Check Out (Camera Photo + GPS)'),
                      style: FilledButton.styleFrom(backgroundColor: Colors.redAccent),
                    ),
                  ),
                ],
                if (_statusMsg != null) ...[
                  const SizedBox(height: 10),
                  Text(_statusMsg!, style: const TextStyle(color: Colors.amberAccent, fontSize: 12)),
                ],
              ],
            ),
          ),

          const SizedBox(height: 16),
          ],

          // 4 KPI Boxes: Present, Half-Day, Absent, Total
          Row(
            children: [
              _kpiBox('PRESENT', '$presentCount', Colors.green),
              const SizedBox(width: 6),
              _kpiBox('HALF-DAY', '$halfDayCount', Colors.amber),
              const SizedBox(width: 6),
              _kpiBox('ABSENT', '$absentCount', Colors.red),
              const SizedBox(width: 6),
              _kpiBox('TOTAL', '${rows.length}', Colors.blue),
            ],
          ),

          const SizedBox(height: 12),
          TextField(
            onChanged: (v) => setState(() => _search = v),
            decoration: InputDecoration(
              hintText: 'Search employee or role...',
              prefixIcon: const Icon(Icons.search, size: 18),
              filled: true,
              fillColor: Colors.white,
              contentPadding: const EdgeInsets.symmetric(vertical: 10),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Colors.black12)),
            ),
          ),
          const SizedBox(height: 8),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                for (final f in const [
                  ['ALL', 'All'],
                  ['PRESENT', 'Present'],
                  ['ON_DUTY', 'On Duty'],
                  ['HALF_DAY', 'Half-Day'],
                  ['ABSENT', 'Absent'],
                ])
                  Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: ChoiceChip(
                      label: Text(f[1], style: const TextStyle(fontSize: 11)),
                      selected: _filter == f[0],
                      onSelected: (_) => setState(() => _filter = f[0]),
                    ),
                  ),
              ],
            ),
          ),

          const SizedBox(height: 12),
          const Text("Team Attendance & Live Location", style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 10),

          if (filtered.isEmpty)
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
              child: const Text('No attendance records match this filter.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
            )
          else
            ...filtered.asMap().entries.map((entry) {
              final idx = entry.key;
              final rec = entry.value;
              final isAbsent = rec['_isAbsent'] == true;
              final rs = rec['_rosterStatus'].toString();
              final lat = (rec['lastLat'] as num?)?.toDouble();
              final lng = (rec['lastLng'] as num?)?.toDouble();
              final key = (lat != null && lng != null) ? '${lat.toStringAsFixed(4)},${lng.toStringAsFixed(4)}' : '';
              final area = rec['checkInPlace']?.toString() ?? _placeCache[key] ?? 'Detecting area...';
              final hasInPhoto = rec['hasCheckInPhoto'] == true;
              final hasOutPhoto = rec['hasCheckOutPhoto'] == true;

              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: isAbsent ? const [Color(0xFF7F1D1D), Color(0xFF450A0A)] : const [Color(0xFF1B3A2F), Color(0xFF11261F)],
                  ),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('S.No #${idx + 1}', style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 10, fontWeight: FontWeight.bold)),
                              Text(rec['personName'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                              Text('${rec['roleLabel'] ?? 'Staff'} • ${rec['projectName'] ?? 'General'}', style: const TextStyle(color: Colors.white70, fontSize: 11)),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: rs == 'ON_DUTY'
                                ? Colors.greenAccent
                                : rs == 'HALF_DAY'
                                    ? Colors.amberAccent
                                    : rs == 'ABSENT'
                                        ? Colors.red.shade100
                                        : Colors.white,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Text(
                            rs.replaceAll('_', ' '),
                            style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.black),
                          ),
                        ),
                      ],
                    ),
                    const Divider(color: Colors.white24, height: 20),
                    if (isAbsent)
                      const Text('Not checked in yet for selected date.', style: TextStyle(color: Colors.white70, fontSize: 12))
                    else ...[
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('In: ${_fmtTime(rec['checkInAt'])}', style: const TextStyle(color: Colors.white, fontSize: 12)),
                          Text('Out: ${_fmtTime(rec['checkOutAt'])}', style: const TextStyle(color: Colors.white70, fontSize: 12)),
                          Text('${_fmtDur(rec['workedMinutes'])} • ${rec['pingCount'] ?? 0} pings', style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 12, fontWeight: FontWeight.bold)),
                        ],
                      ),
                      if (lat != null && lng != null) ...[
                        const SizedBox(height: 8),
                        Text('📍 $area', style: const TextStyle(color: Color(0xFFFDE68A), fontSize: 12)),
                      ],
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          if (hasInPhoto)
                            FilledButton.icon(
                              onPressed: () => _viewPhoto(rec['id'].toString(), 'in', '${rec['personName']} — Check-In Photo'),
                              icon: const Icon(Icons.photo, size: 14),
                              label: const Text('In Photo', style: TextStyle(fontSize: 11)),
                              style: FilledButton.styleFrom(backgroundColor: const Color(0xFFF59E0B), foregroundColor: Colors.black),
                            ),
                          if (hasOutPhoto)
                            FilledButton.icon(
                              onPressed: () => _viewPhoto(rec['id'].toString(), 'out', '${rec['personName']} — Check-Out Photo'),
                              icon: const Icon(Icons.photo, size: 14),
                              label: const Text('Out Photo', style: TextStyle(fontSize: 11)),
                              style: FilledButton.styleFrom(backgroundColor: const Color(0xFFF59E0B), foregroundColor: Colors.black),
                            ),
                          if (lat != null && lng != null)
                            FilledButton.icon(
                              onPressed: () => _openMap(lat, lng),
                              icon: const Icon(Icons.map, size: 14),
                              label: const Text('Live Map', style: TextStyle(fontSize: 11)),
                              style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Colors.black),
                            ),
                        ],
                      ),
                    ],
                  ],
                ),
              );
            }),
        ],
      ),
    );
  }

  Widget _kpiBox(String label, String val, MaterialColor color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border(top: BorderSide(color: color, width: 4)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.black54)),
            const SizedBox(height: 4),
            Text(val, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: color.shade700)),
          ],
        ),
      ),
    );
  }
}
