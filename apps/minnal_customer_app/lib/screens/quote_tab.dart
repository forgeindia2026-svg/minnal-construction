import 'package:flutter/material.dart';
import '../services/customer_api.dart';

class QuoteTab extends StatefulWidget {
  final CustomerApiClient api;
  const QuoteTab({super.key, required this.api});

  @override
  State<QuoteTab> createState() => _QuoteTabState();
}

class _QuoteTabState extends State<QuoteTab> {
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _areaCtrl = TextEditingController();
  bool _submitting = false;
  String? _successRef;
  String? _error;

  Future<void> _submit() async {
    if (_nameCtrl.text.trim().isEmpty || _phoneCtrl.text.trim().isEmpty) return;
    setState(() {
      _submitting = true;
      _error = null;
      _successRef = null;
    });
    try {
      final res = await widget.api.submitEnquiry({
        'fullName': _nameCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim(),
        'location': _cityCtrl.text.trim(),
        'serviceType': 'Residential Construction',
        if (_areaCtrl.text.isNotEmpty) 'approxArea': double.tryParse(_areaCtrl.text),
      });
      setState(() {
        _successRef = res['referenceNumber']?.toString() ?? 'Submitted';
        _nameCtrl.clear();
        _phoneCtrl.clear();
        _cityCtrl.clear();
        _areaCtrl.clear();
      });
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Request a Free Quote', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
        const SizedBox(height: 6),
        const Text('Share your plot details and our engineering team will contact you.', style: TextStyle(color: Colors.black54, fontSize: 13)),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: Colors.black12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
                if (_successRef != null)
                  Container(
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(10)),
                    child: Text('Enquiry Submitted! Ref: $_successRef', style: TextStyle(color: Colors.green.shade800, fontWeight: FontWeight.bold)),
                  ),
                if (_error != null)
                  Container(
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(10)),
                    child: Text(_error!, style: TextStyle(color: Colors.red.shade800)),
                  ),
                TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Full Name *', border: OutlineInputBorder())),
                const SizedBox(height: 12),
                TextField(controller: _phoneCtrl, keyboardType: TextInputType.phone, decoration: const InputDecoration(labelText: 'Phone Number *', border: OutlineInputBorder())),
                const SizedBox(height: 12),
                TextField(controller: _cityCtrl, decoration: const InputDecoration(labelText: 'Site Location / City', border: OutlineInputBorder())),
                const SizedBox(height: 12),
                TextField(controller: _areaCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Approx Built-up Area (sq.ft)', border: OutlineInputBorder())),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _submitting ? null : _submit,
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF181614),
                    foregroundColor: const Color(0xFFFCD34D),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  child: Text(_submitting ? 'Submitting...' : 'Get Custom Quote'),
                ),
            ],
          ),
        ),
      ],
    );
  }
}
