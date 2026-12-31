import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class StaffApiClient {
  static const String _envApiUrl = String.fromEnvironment('API_URL', defaultValue: '');

  static String get defaultBaseUrl {
    if (_envApiUrl.isNotEmpty) return _envApiUrl;
    return (!kIsWeb && Platform.isAndroid) ? 'http://10.0.2.2:8080/api/v1' : 'http://localhost:8080/api/v1';
  }
  static const String _keyToken = 'staff_access_token';
  static const String _keyRefresh = 'staff_refresh_token';
  static const String _keyUser = 'staff_user_json';
  static const String _keyBaseUrl = 'staff_base_url';

  String baseUrl = defaultBaseUrl;
  String? accessToken;
  String? refreshToken;
  Map<String, dynamic>? currentUser;
  void Function()? onUnauthorized;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    baseUrl = prefs.getString(_keyBaseUrl) ?? defaultBaseUrl;
    accessToken = prefs.getString(_keyToken);
    refreshToken = prefs.getString(_keyRefresh);
    final userRaw = prefs.getString(_keyUser);
    if (userRaw != null) {
      currentUser = jsonDecode(userRaw) as Map<String, dynamic>;
    }
  }

  Future<void> setBaseUrl(String url) async {
    final clean = url.trim().replaceAll(RegExp(r'/+$'), '');
    baseUrl = clean.isEmpty ? defaultBaseUrl : clean;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyBaseUrl, baseUrl);
  }

  Map<String, String> get _authHeaders => {
        'Content-Type': 'application/json',
        if (accessToken != null) 'Authorization': 'Bearer $accessToken',
      };

  Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http
        .post(
          Uri.parse('$baseUrl/auth/login'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'email': email.trim(), 'password': password}),
        )
        .timeout(const Duration(seconds: 15));
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Invalid login credentials');
    }
    final data = body['data'] as Map<String, dynamic>;
    accessToken = data['accessToken'] as String;
    refreshToken = data['refreshToken'] as String?;
    currentUser = data['user'] as Map<String, dynamic>;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyToken, accessToken!);
    if (refreshToken != null) await prefs.setString(_keyRefresh, refreshToken!);
    await prefs.setString(_keyUser, jsonEncode(currentUser));
    return currentUser!;
  }

  Future<void> logout() async {
    accessToken = null;
    refreshToken = null;
    currentUser = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyToken);
    await prefs.remove(_keyRefresh);
    await prefs.remove(_keyUser);
  }

  Future<bool> _tryRefresh() async {
    if (refreshToken == null) return false;
    try {
      final res = await http
          .post(
            Uri.parse('$baseUrl/auth/refresh'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'refreshToken': refreshToken}),
          )
          .timeout(const Duration(seconds: 10));
      if (res.statusCode >= 400 || res.body.isEmpty) return false;
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      if (body['success'] != true) return false;
      final data = body['data'] as Map<String, dynamic>;
      accessToken = data['accessToken'] as String;
      refreshToken = data['refreshToken'] as String?;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_keyToken, accessToken!);
      if (refreshToken != null) await prefs.setString(_keyRefresh, refreshToken!);
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<Map<String, dynamic>> _decodeOrThrow(http.Response res) async {
    if (res.statusCode == 401) {
      await logout();
      onUnauthorized?.call();
      throw Exception('Session expired. Please Sign In again.');
    }
    if (res.body.isEmpty) {
      throw Exception('Server error (${res.statusCode}). Please try again.');
    }
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Request failed (${res.statusCode})');
    }
    return body;
  }

  Future<dynamic> _get(String path) async {
    var res = await http
        .get(Uri.parse('$baseUrl$path'), headers: _authHeaders)
        .timeout(const Duration(seconds: 15));
    if (res.statusCode == 401 && await _tryRefresh()) {
      res = await http
          .get(Uri.parse('$baseUrl$path'), headers: _authHeaders)
          .timeout(const Duration(seconds: 15));
    }
    return (await _decodeOrThrow(res))['data'];
  }

  Future<dynamic> _post(String path, Map<String, dynamic> payload) async {
    var res = await http
        .post(
          Uri.parse('$baseUrl$path'),
          headers: _authHeaders,
          body: jsonEncode(payload),
        )
        .timeout(const Duration(seconds: 15));
    if (res.statusCode == 401 && await _tryRefresh()) {
      res = await http
          .post(
            Uri.parse('$baseUrl$path'),
            headers: _authHeaders,
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 15));
    }
    return (await _decodeOrThrow(res))['data'];
  }

  Future<dynamic> _patch(String path, Map<String, dynamic> payload) async {
    var res = await http
        .patch(
          Uri.parse('$baseUrl$path'),
          headers: _authHeaders,
          body: jsonEncode(payload),
        )
        .timeout(const Duration(seconds: 15));
    if (res.statusCode == 401 && await _tryRefresh()) {
      res = await http
          .patch(
            Uri.parse('$baseUrl$path'),
            headers: _authHeaders,
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 15));
    }
    return (await _decodeOrThrow(res))['data'];
  }

  Future<void> _delete(String path) async {
    var res = await http
        .delete(Uri.parse('$baseUrl$path'), headers: _authHeaders)
        .timeout(const Duration(seconds: 15));
    if (res.statusCode == 401 && await _tryRefresh()) {
      res = await http
          .delete(Uri.parse('$baseUrl$path'), headers: _authHeaders)
          .timeout(const Duration(seconds: 15));
    }
    await _decodeOrThrow(res);
  }

  Future<Map<String, dynamic>> getCompanyFinanceSummary() async {
    return (await _get('/finance/company-summary')) as Map<String, dynamic>;
  }

  Future<List<dynamic>> listProjects() async {
    final data = await _get('/projects?size=50') as Map<String, dynamic>;
    return (data['content'] as List<dynamic>?) ?? [];
  }

  Future<List<dynamic>> listSitePayments(String projectId) async {
    return (await _get('/projects/$projectId/finance/payments')) as List<dynamic>;
  }

  Future<void> recordSitePayment(String projectId, Map<String, dynamic> payload) async {
    await _post('/projects/$projectId/finance/payments', payload);
  }

  Future<List<dynamic>> listSiteExpenses(String projectId) async {
    return (await _get('/projects/$projectId/finance/expenses')) as List<dynamic>;
  }

  Future<void> recordSiteExpense(String projectId, Map<String, dynamic> payload) async {
    await _post('/projects/$projectId/finance/expenses', payload);
  }

  Future<Map<String, dynamic>> createProject(Map<String, dynamic> payload) async {
    return (await _post('/projects', payload)) as Map<String, dynamic>;
  }

  Future<void> addProjectStage(String projectId, Map<String, dynamic> payload) async {
    await _post('/projects/$projectId/stages', payload);
  }

  Future<Map<String, dynamic>?> getMyActiveAttendance() async {
    final data = await _get('/attendance/my-active');
    return data as Map<String, dynamic>?;
  }

  Future<List<dynamic>> listAttendance(String date) async {
    return (await _get('/attendance?date=$date')) as List<dynamic>;
  }

  Future<Map<String, dynamic>> checkInWithPhoto({
    required File photo,
    required double latitude,
    required double longitude,
    double? accuracyMeters,
    String? placeName,
    String? projectId,
    String? notes,
  }) async {
    final req = http.MultipartRequest('POST', Uri.parse('$baseUrl/attendance/check-in-photo'));
    if (accessToken != null) req.headers['Authorization'] = 'Bearer $accessToken';
    req.files.add(await http.MultipartFile.fromPath('file', photo.path));
    req.fields['latitude'] = latitude.toString();
    req.fields['longitude'] = longitude.toString();
    if (accuracyMeters != null) req.fields['accuracyMeters'] = accuracyMeters.toString();
    if (placeName != null) req.fields['placeName'] = placeName;
    if (projectId != null && projectId.isNotEmpty) req.fields['projectId'] = projectId;
    if (notes != null && notes.isNotEmpty) req.fields['notes'] = notes;

    final streamed = await req.send().timeout(const Duration(seconds: 25));
    final body = jsonDecode(await streamed.stream.bytesToString()) as Map<String, dynamic>;
    if (streamed.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Check-in failed');
    }
    return body['data'] as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> checkOutWithPhoto({
    required String attendanceId,
    required File photo,
    required double latitude,
    required double longitude,
    String? placeName,
    String? notes,
  }) async {
    final req = http.MultipartRequest(
      'POST',
      Uri.parse('$baseUrl/attendance/$attendanceId/check-out-photo'),
    );
    if (accessToken != null) req.headers['Authorization'] = 'Bearer $accessToken';
    req.files.add(await http.MultipartFile.fromPath('file', photo.path));
    req.fields['latitude'] = latitude.toString();
    req.fields['longitude'] = longitude.toString();
    if (placeName != null) req.fields['placeName'] = placeName;
    if (notes != null && notes.isNotEmpty) req.fields['notes'] = notes;

    final streamed = await req.send().timeout(const Duration(seconds: 25));
    final body = jsonDecode(await streamed.stream.bytesToString()) as Map<String, dynamic>;
    if (streamed.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Check-out failed');
    }
    return body['data'] as Map<String, dynamic>;
  }

  Future<void> sendLocationPing(String attendanceId, double lat, double lng, double? acc) async {
    await _post('/attendance/$attendanceId/ping', {
      'latitude': lat,
      'longitude': lng,
      'accuracyMeters': ?acc,
    });
  }

  Future<String> reverseGeocode(double lat, double lng) async {
    try {
      final res = await http
          .get(
            Uri.parse('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=$lat&lon=$lng&zoom=16'),
            headers: {'User-Agent': 'MinnalConstructionsERP/1.0'},
          )
          .timeout(const Duration(seconds: 6));
      if (res.statusCode != 200) return 'Location pinned';
      final data = jsonDecode(res.body) as Map<String, dynamic>;
      final a = (data['address'] as Map<String, dynamic>?) ?? {};
      final area = a['suburb'] ?? a['neighbourhood'] ?? a['road'] ?? a['village'] ?? a['town'];
      final city = a['city'] ?? a['town'] ?? a['state_district'] ?? a['state'];
      final parts = [area, city].where((e) => e != null && e.toString().isNotEmpty).toList();
      return parts.isNotEmpty ? parts.join(', ') : 'Location pinned';
    } catch (_) {
      return 'Location pinned';
    }
  }

  Future<List<dynamic>> listSiteReports() async {
    final data = await _get('/site-reports?size=50') as Map<String, dynamic>;
    return (data['content'] as List<dynamic>?) ?? [];
  }

  Future<List<dynamic>> listSites() async {
    final data = await _get('/sites?size=50') as Map<String, dynamic>;
    return (data['content'] as List<dynamic>?) ?? [];
  }

  Future<Map<String, dynamic>> createSiteReport(Map<String, dynamic> payload) async {
    return (await _post('/site-reports', payload)) as Map<String, dynamic>;
  }

  Future<void> reviewSiteReport(String id, String action) async {
    await _post('/site-reports/$id/$action', {});
  }

  Future<List<dynamic>> listReportPhotos(String reportId) async {
    try {
      return (await _get('/site-reports/$reportId/photos')) as List<dynamic>;
    } catch (_) {
      return [];
    }
  }

  String reportPhotoUrl(String photoId) => '$baseUrl/public/portal/photos/$photoId';

  Future<void> uploadReportPhoto(String reportId, List<int> bytes, String filename, {String? caption}) async {
    final req = http.MultipartRequest('POST', Uri.parse('$baseUrl/site-reports/$reportId/photos'));
    if (accessToken != null) req.headers['Authorization'] = 'Bearer $accessToken';
    req.files.add(http.MultipartFile.fromBytes('file', bytes, filename: filename));
    if (caption != null && caption.isNotEmpty) req.fields['caption'] = caption;
    final streamed = await req.send().timeout(const Duration(seconds: 25));
    if (streamed.statusCode >= 400) {
      throw Exception('Photo upload failed');
    }
  }

  Future<List<dynamic>> listEmployees() async {
    return (await _get('/employees')) as List<dynamic>;
  }

  Future<void> createEmployee(Map<String, dynamic> payload) async {
    await _post('/employees', payload);
  }

  Future<void> updateEmployeeStatus(String id, String status) async {
    await _patch('/employees/$id/status', {'status': status});
  }

  Future<List<dynamic>> listEnquiries() async {
    final data = await _get('/enquiries?size=50') as Map<String, dynamic>;
    return (data['content'] as List<dynamic>?) ?? [];
  }

  Future<void> updateEnquiryStatus(String id, String status) async {
    await _patch('/enquiries/$id/status', {'status': status});
  }

  Future<List<dynamic>> listQuotations() async {
    final data = await _get('/quotations?size=50') as Map<String, dynamic>;
    return (data['content'] as List<dynamic>?) ?? [];
  }

  Future<void> convertQuotationToProject(String id, String projectName) async {
    await _post('/quotations/$id/convert-to-project', {'projectName': projectName});
  }

  Future<List<dynamic>> listMaterials() async {
    return (await _get('/materials')) as List<dynamic>;
  }

  Future<void> stockInMaterial(String materialId, double qty, String notes) async {
    await _post('/inventory/stock-in', {
      'materialId': materialId,
      'quantity': qty,
      'notes': notes,
    });
  }

  Future<void> issueMaterialToSite(String materialId, String? projectId, double qty, String notes) async {
    await _post('/inventory/issue', {
      'materialId': materialId,
      'projectId': ?projectId,
      'quantity': qty,
      'notes': notes,
    });
  }

  Future<List<dynamic>> listCustomers() async {
    final data = await _get('/customers?size=50') as Map<String, dynamic>;
    return (data['content'] as List<dynamic>?) ?? [];
  }

  Future<void> createCustomer(Map<String, dynamic> payload) async {
    await _post('/customers', payload);
  }

  Future<List<dynamic>> listUsers() async {
    return (await _get('/users')) as List<dynamic>;
  }

  Future<void> createUser(Map<String, dynamic> payload) async {
    await _post('/users', payload);
  }

  Future<List<dynamic>> listAdminReels() async {
    return (await _get('/admin/website/reels')) as List<dynamic>;
  }

  Future<List<dynamic>> listAccountingEntries(String type) async {
    return (await _get('/finance/entries?type=$type')) as List<dynamic>;
  }

  Future<void> createAccountingEntry(Map<String, dynamic> payload) async {
    await _post('/finance/entries', payload);
  }

  Future<void> updateAccountingStatus(String id, String status) async {
    await _patch('/finance/entries/$id/status', {'status': status});
  }

  Future<void> deleteAccountingEntry(String id) async {
    await _delete('/finance/entries/$id');
  }

  Future<List<dynamic>> listAllCustomerReceipts() async {
    return (await _get('/finance/customer-receipts')) as List<dynamic>;
  }

  Future<List<dynamic>> listAllExpenses() async {
    return (await _get('/finance/expenses')) as List<dynamic>;
  }

  Future<List<dynamic>> listErpRecords(String type) async {
    return (await _get('/erp/records?type=$type')) as List<dynamic>;
  }

  Future<void> createErpRecord(Map<String, dynamic> payload) async {
    await _post('/erp/records', payload);
  }

  Future<void> deleteErpRecord(String id) async {
    await _delete('/erp/records/$id');
  }

  Future<Map<String, dynamic>> getErpReport(String reportKey) async {
    return (await _get('/erp/reports/$reportKey')) as Map<String, dynamic>;
  }

  Future<void> uploadReel({
    required List<int> bytes,
    required String filename,
    required String title,
    String? location,
    String category = 'Residential',
    String? caption,
  }) async {
    final req = http.MultipartRequest('POST', Uri.parse('$baseUrl/admin/website/reels'));
    if (accessToken != null) req.headers['Authorization'] = 'Bearer $accessToken';
    req.files.add(http.MultipartFile.fromBytes('file', bytes, filename: filename));
    req.fields['title'] = title;
    if (location != null && location.isNotEmpty) req.fields['location'] = location;
    req.fields['category'] = category;
    if (caption != null && caption.isNotEmpty) req.fields['caption'] = caption;
    final streamed = await req.send().timeout(const Duration(seconds: 60));
    if (streamed.statusCode >= 400) {
      throw Exception('Failed to upload reel');
    }
  }

  Future<void> deleteReel(String id) async {
    final res = await http
        .delete(Uri.parse('$baseUrl/admin/website/reels/$id'), headers: _authHeaders)
        .timeout(const Duration(seconds: 15));
    if (res.statusCode >= 400) {
      throw Exception('Failed to delete reel');
    }
  }
}
