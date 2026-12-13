import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme.dart';
import 'providers/campus_provider.dart';
import 'screens/home_shell.dart';
import 'screens/login_screen.dart';
import 'services/notification_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await NotificationService.instance.init();
  runApp(const CampusPulseApp());
}

class CampusPulseApp extends StatelessWidget {
  const CampusPulseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => CampusProvider(),
      child: MaterialApp(
        title: 'CampusPulse · KIIT',
        debugShowCheckedModeBanner: false,
        theme: CampusTheme.darkTheme(),
        home: const _RootGate(),
      ),
    );
  }
}

class _RootGate extends StatelessWidget {
  const _RootGate();

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<CampusProvider>();

    if (provider.isInitializing) {
      return const Scaffold(
        body: Center(
          child: CircularProgressIndicator(color: CampusTheme.emerald),
        ),
      );
    }

    if (provider.token == null || provider.token!.isEmpty) {
      return const LoginScreen();
    }

    return const HomeShell();
  }
}
