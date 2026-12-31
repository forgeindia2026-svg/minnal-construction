import 'package:flutter_test/flutter_test.dart';
import 'package:minnal_customer_app/main.dart';
import 'package:minnal_customer_app/services/customer_api.dart';

void main() {
  testWidgets('Customer app smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(MinnalCustomerApp(api: CustomerApiClient(), enableWebView: false));
    expect(find.text('Minnal Constructions'), findsOneWidget);
  });
}
