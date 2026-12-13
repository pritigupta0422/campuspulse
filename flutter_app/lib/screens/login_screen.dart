import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/campus_provider.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  String _mode = 'login'; // 'login' | 'register' | 'admin'
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _passcodeCtrl = TextEditingController();
  final _studentIdCtrl = TextEditingController();
  final _deptCtrl = TextEditingController(text: 'School of Computer Engineering (KIIT)');
  final _yearCtrl = TextEditingController(text: 'B.Tech · 2nd Year');
  late TextEditingController _serverCtrl;
  String? _error;

  @override
  void initState() {
    super.initState();
    _serverCtrl = TextEditingController(text: context.read<CampusProvider>().baseUrl);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _passcodeCtrl.dispose();
    _studentIdCtrl.dispose();
    _deptCtrl.dispose();
    _yearCtrl.dispose();
    _serverCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() => _error = null);
    final provider = context.read<CampusProvider>();
    await provider.setBaseUrl(_serverCtrl.text);

    try {
      if (_mode == 'admin') {
        await provider.login(passcode: _passcodeCtrl.text.trim());
      } else if (_mode == 'register') {
        await provider.register(
          name: _nameCtrl.text.trim(),
          email: _emailCtrl.text.trim(),
          password: _passCtrl.text,
          studentId: _studentIdCtrl.text.trim(),
          department: _deptCtrl.text.trim(),
          year: _yearCtrl.text.trim(),
        );
      } else {
        await provider.login(
          email: _emailCtrl.text.trim(),
          password: _passCtrl.text,
        );
      }
    } catch (e) {
      setState(() => _error = e.toString());
    }
  }

  @override
  Widget build(BuildContext context) {
    final loading = context.watch<CampusProvider>().isLoading;

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: CampusTheme.emerald,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(Icons.bolt_rounded, color: Colors.black, size: 28),
                      ),
                      const SizedBox(width: 12),
                      const Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'CAMPUSPULSE',
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 0.8,
                            ),
                          ),
                          Text(
                            'KIIT Alerts, Deadlines & Events',
                            style: TextStyle(color: CampusTheme.textSecondary, fontSize: 12),
                          ),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),

                  // Mode Selector
                  Container(
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: CampusTheme.surface,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: CampusTheme.border),
                    ),
                    child: Row(
                      children: [
                        _tab('login', 'Student'),
                        _tab('register', 'Register'),
                        _tab('admin', 'Admin'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),

                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          if (_error != null) ...[
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: CampusTheme.rose.withValues(alpha: 0.14),
                                borderRadius: BorderRadius.circular(10),
                                border: Border.all(color: CampusTheme.rose.withValues(alpha: 0.5)),
                              ),
                              child: Text(
                                _error!,
                                style: const TextStyle(color: CampusTheme.rose, fontSize: 12),
                              ),
                            ),
                            const SizedBox(height: 14),
                          ],

                          if (_mode == 'register') ...[
                            TextField(
                              controller: _nameCtrl,
                              decoration: const InputDecoration(labelText: 'Full Name'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _studentIdCtrl,
                              decoration: const InputDecoration(labelText: 'KIIT Roll / Student ID'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _deptCtrl,
                              decoration: const InputDecoration(labelText: 'Department / School'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _yearCtrl,
                              decoration: const InputDecoration(labelText: 'Year / Program'),
                            ),
                            const SizedBox(height: 12),
                          ],

                          if (_mode == 'admin') ...[
                            TextField(
                              controller: _passcodeCtrl,
                              obscureText: true,
                              decoration: const InputDecoration(labelText: 'Administrator Passcode'),
                            ),
                          ] else ...[
                            TextField(
                              controller: _emailCtrl,
                              keyboardType: TextInputType.emailAddress,
                              decoration: const InputDecoration(labelText: 'KIIT Email'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _passCtrl,
                              obscureText: true,
                              decoration: const InputDecoration(labelText: 'Password'),
                            ),
                          ],

                          const SizedBox(height: 14),
                          TextField(
                            controller: _serverCtrl,
                            decoration: const InputDecoration(
                              labelText: 'CampusPulse Server URL',
                              helperText: 'Android Emulator: http://10.0.2.2:3001',
                              helperStyle: TextStyle(color: CampusTheme.textSecondary, fontSize: 11),
                            ),
                          ),
                          const SizedBox(height: 18),

                          ElevatedButton(
                            onPressed: loading ? null : _submit,
                            child: loading
                                ? const SizedBox(
                                    height: 18,
                                    width: 18,
                                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black),
                                  )
                                : Text(
                                    _mode == 'register'
                                        ? 'Create Account'
                                        : _mode == 'admin'
                                            ? 'Sign in as Admin'
                                            : 'Sign In',
                                  ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _tab(String value, String label) {
    final active = _mode == value;
    return Expanded(
      child: GestureDetector(
        onTap: () => setState(() {
          _mode = value;
          _error = null;
        }),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: active ? CampusTheme.emerald : Colors.transparent,
            borderRadius: BorderRadius.circular(9),
          ),
          alignment: Alignment.center,
          child: Text(
            label,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: active ? Colors.black : CampusTheme.textSecondary,
            ),
          ),
        ),
      ),
    );
  }
}
