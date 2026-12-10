/// Configuration de l'API d'analyse. Toutes les valeurs à ajuster sont ici.
abstract final class ApiConfig {
  // URL ngrok fournie au lancement avec --dart-define=API_BASE_URL=...
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: '',
  );

  /// Faux si l'app a été lancée sans --dart-define / dart_defines.json.
  static bool get isConfigured =>
      baseUrl.isNotEmpty && !baseUrl.contains('example.invalid');

  static const String analyzePath = '/api/v1/mobile/scan';

  // La clé est fournie au lancement ; une clé embarquée dans l'application reste extractible.
  static const String apiKey = String.fromEnvironment(
    'API_KEY',
    defaultValue: '',
  );
  static const String authHeaderName = 'X-Mobile-Api-Key';
  static const String authHeaderPrefix = '';

  static const String responseTextKey = 'patient_message';

  /// Délai maximal (vision + agent Rodium côté serveur, jusqu'à ~3 min).
  /// Surcharge : --dart-define=ANALYZE_TIMEOUT_SEC=180
  static Duration get timeout {
    const raw = String.fromEnvironment('ANALYZE_TIMEOUT_SEC', defaultValue: '180');
    final sec = int.tryParse(raw) ?? 180;
    return Duration(seconds: sec.clamp(30, 300));
  }

  /// URI complète vers le point de terminaison d'analyse.
  static Uri get analyzeUri => Uri.parse('$baseUrl$analyzePath');

  /// En-têtes HTTP ; MultipartRequest ajoute le Content-Type avec sa frontière.
  static Map<String, String> get headers {
    final headersMap = <String, String>{
      'Accept': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    };
    if (apiKey.isNotEmpty) {
      headersMap[authHeaderName] = '$authHeaderPrefix$apiKey';
    }
    return headersMap;
  }
}
