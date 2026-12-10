import 'package:flutter/material.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../../core/config/api_config.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_text_styles.dart';

/// Avertit en debug si API_BASE_URL / API_KEY ne sont pas injectés au build.
class ApiSetupBanner extends StatelessWidget {
  const ApiSetupBanner({super.key});

  @override
  Widget build(BuildContext context) {
    if (ApiConfig.isConfigured) {
      return const SizedBox.shrink();
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 16.0),
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: AppColors.errorContainer,
        borderRadius: BorderRadius.circular(12.0),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(
            Symbols.link_off,
            color: AppColors.error,
            size: 22.0,
          ),
          const SizedBox(width: 12.0),
          Expanded(
            child: Text(
              'API non configurée. À la racine du projet : '
              './scripts/mobile-run.sh (émulateur) ou voir docs/MOBILE_CONNECT.md.',
              style: AppTextStyles.bodySm.copyWith(
                color: AppColors.onErrorContainer,
              ),
            ),
          ),
        ],
      ),
    );
  }
}