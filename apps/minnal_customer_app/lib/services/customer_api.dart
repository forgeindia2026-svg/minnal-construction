import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class CustomerApiClient {
  static const String _envApiUrl = String.fromEnvironment('API_URL', defaultValue: '');

  static String get defaultBaseUrl {
    if (_envApiUrl.isNotEmpty) return _envApiUrl;
    return (!kIsWeb && Platform.isAndroid) ? 'http://10.0.2.2:8080/api/v1' : 'http://localhost:8080/api/v1';
  }
  static const String _keyBaseUrl = 'cust_base_url';

  String baseUrl = defaultBaseUrl;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    baseUrl = prefs.getString(_keyBaseUrl) ?? defaultBaseUrl;
  }

  Future<void> setBaseUrl(String url) async {
    final clean = url.trim().replaceAll(RegExp(r'/+$'), '');
    baseUrl = clean.isEmpty ? defaultBaseUrl : clean;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyBaseUrl, baseUrl);
  }

  Future<Map<String, dynamic>> lookupPortal({String? projectCode, required String phone}) async {
    final q = <String>['phone=${Uri.encodeComponent(phone.trim())}'];
    if (projectCode != null && projectCode.trim().isNotEmpty) {
      q.add('projectCode=${Uri.encodeComponent(projectCode.trim())}');
    }
    final uri = Uri.parse('$baseUrl/public/portal/lookup?${q.join('&')}');
    final res = await http.get(uri).timeout(const Duration(seconds: 15));
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Site not found');
    }
    return body['data'] as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> getPortalByToken(String token) async {
    final uri = Uri.parse('$baseUrl/public/portal/by-token/${Uri.encodeComponent(token.trim())}');
    final res = await http.get(uri).timeout(const Duration(seconds: 15));
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Invalid portal link');
    }
    return body['data'] as Map<String, dynamic>;
  }

  String photoUrl(String photoId) => '$baseUrl/public/portal/photos/$photoId';

  Future<List<dynamic>> getNotifications(String phone) async {
    try {
      final res = await http
          .get(Uri.parse('$baseUrl/public/portal/notifications?phone=${Uri.encodeComponent(phone.trim())}'))
          .timeout(const Duration(seconds: 10));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      return (body['data'] as List<dynamic>?) ?? [];
    } catch (_) {
      return [];
    }
  }

  Future<void> markNotificationsRead(String phone) async {
    try {
      await http
          .post(Uri.parse('$baseUrl/public/portal/notifications/mark-read?phone=${Uri.encodeComponent(phone.trim())}'))
          .timeout(const Duration(seconds: 8));
    } catch (_) {}
  }

  Future<List<dynamic>> getServices() async {
    try {
      final res = await http.get(Uri.parse('$baseUrl/public/services')).timeout(const Duration(seconds: 10));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      return (body['data'] as List<dynamic>?) ?? [];
    } catch (_) {
      return [];
    }
  }

  Future<List<dynamic>> getProjects() async {
    try {
      final res = await http.get(Uri.parse('$baseUrl/public/projects')).timeout(const Duration(seconds: 10));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      return (body['data'] as List<dynamic>?) ?? [];
    } catch (_) {
      return [];
    }
  }

  Future<List<dynamic>> getReels() async {
    try {
      final res = await http.get(Uri.parse('$baseUrl/public/reels')).timeout(const Duration(seconds: 10));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      return (body['data'] as List<dynamic>?) ?? [];
    } catch (_) {
      return [];
    }
  }

  String reelMediaUrl(String id) => '$baseUrl/public/reels/$id/media';

  String reelDownloadUrl(String id) => '$baseUrl/public/reels/$id/media?download=true';

  Future<void> likeReel(String id) async {
    try {
      await http.post(Uri.parse('$baseUrl/public/reels/$id/like')).timeout(const Duration(seconds: 8));
    } catch (_) {}
  }

  Future<List<dynamic>> getReelComments(String id) async {
    try {
      final res = await http.get(Uri.parse('$baseUrl/public/reels/$id/comments')).timeout(const Duration(seconds: 10));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      return (body['data'] as List<dynamic>?) ?? [];
    } catch (_) {
      return [];
    }
  }

  Future<Map<String, dynamic>> postReelComment(String id, String authorName, String commentText) async {
    final res = await http
        .post(
          Uri.parse('$baseUrl/public/reels/$id/comments'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'authorName': authorName, 'commentText': commentText}),
        )
        .timeout(const Duration(seconds: 10));
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Failed to post comment');
    }
    return body['data'] as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> submitEnquiry(Map<String, dynamic> payload) async {
    final res = await http
        .post(
          Uri.parse('$baseUrl/public/enquiries'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode(payload),
        )
        .timeout(const Duration(seconds: 15));
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400 || body['success'] != true) {
      throw Exception(body['message'] ?? 'Failed to submit enquiry');
    }
    return body['data'] as Map<String, dynamic>;
  }
}
