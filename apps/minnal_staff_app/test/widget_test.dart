import 'package:flutter_test/flutter_test.dart';
import 'package:minnal_staff_app/main.dart';
import 'package:minnal_staff_app/services/api_client.dart';

void main() {
  testWidgets('Staff app smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(MinnalStaffApp(api: StaffApiClient()));
    expect(find.text('Minnal Constructions'), findsOneWidget);
  });
}
