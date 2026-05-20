/**
 * Currency ID to code mapping from Invoice Ninja.
 * Source: database/seeders/CurrenciesSeeder.php
 * 
 * @param currencyId - The currency ID from Invoice Ninja
 * @returns The currency code (e.g., "USD", "EUR") or null if not found
 */
export function getCurrencyCode(currencyId: string | number | undefined | null): string | null {
  if (!currencyId) {
    return null;
  }

  const id = typeof currencyId === 'string' ? parseInt(currencyId, 10) : currencyId;
  
  return CURRENCY_MAP[id]?.code || null;
}

/**
 * Get full currency info by ID.
 * 
 * @param currencyId - The currency ID from Invoice Ninja
 * @returns Object with code and name, or null if not found
 */
export function getCurrencyInfo(currencyId: string | number | undefined | null): { code: string; name: string } | null {
  if (!currencyId) {
    return null;
  }

  const id = typeof currencyId === 'string' ? parseInt(currencyId, 10) : currencyId;
  const currency = CURRENCY_MAP[id];
  
  if (!currency) {
    return null;
  }

  return {
    code: currency.code,
    name: currency.name,
  };
}

/**
 * Invoice Ninja currency mapping.
 * Source: database/seeders/CurrenciesSeeder.php
 * ID => { code, name }
 * Total: 142 currencies
 */
const CURRENCY_MAP: Record<number, { code: string; name: string }> = {
  1: { code: 'USD', name: 'US Dollar' },
  2: { code: 'GBP', name: 'British Pound' },
  3: { code: 'EUR', name: 'Euro' },
  4: { code: 'ZAR', name: 'South African Rand' },
  5: { code: 'DKK', name: 'Danish Krone' },
  6: { code: 'ILS', name: 'Israeli Shekel' },
  7: { code: 'SEK', name: 'Swedish Krona' },
  8: { code: 'KES', name: 'Kenyan Shilling' },
  9: { code: 'CAD', name: 'Canadian Dollar' },
  10: { code: 'PHP', name: 'Philippine Peso' },
  11: { code: 'INR', name: 'Indian Rupee' },
  12: { code: 'AUD', name: 'Australian Dollar' },
  13: { code: 'SGD', name: 'Singapore Dollar' },
  14: { code: 'NOK', name: 'Norske Kroner' },
  15: { code: 'NZD', name: 'New Zealand Dollar' },
  16: { code: 'VND', name: 'Vietnamese Dong' },
  17: { code: 'CHF', name: 'Swiss Franc' },
  18: { code: 'GTQ', name: 'Guatemalan Quetzal' },
  19: { code: 'MYR', name: 'Malaysian Ringgit' },
  20: { code: 'BRL', name: 'Brazilian Real' },
  21: { code: 'THB', name: 'Thai Baht' },
  22: { code: 'NGN', name: 'Nigerian Naira' },
  23: { code: 'ARS', name: 'Argentine Peso' },
  24: { code: 'BDT', name: 'Bangladeshi Taka' },
  25: { code: 'AED', name: 'United Arab Emirates Dirham' },
  26: { code: 'HKD', name: 'Hong Kong Dollar' },
  27: { code: 'IDR', name: 'Indonesian Rupiah' },
  28: { code: 'MXN', name: 'Mexican Peso' },
  29: { code: 'EGP', name: 'Egyptian Pound' },
  30: { code: 'COP', name: 'Colombian Peso' },
  31: { code: 'XOF', name: 'West African Franc' },
  32: { code: 'CNY', name: 'Chinese Renminbi' },
  33: { code: 'RWF', name: 'Rwandan Franc' },
  34: { code: 'TZS', name: 'Tanzanian Shilling' },
  35: { code: 'ANG', name: 'Netherlands Antillean Guilder' },
  36: { code: 'TTD', name: 'Trinidad and Tobago Dollar' },
  37: { code: 'XCD', name: 'East Caribbean Dollar' },
  38: { code: 'GHS', name: 'Ghanaian Cedi' },
  39: { code: 'BGN', name: 'Bulgarian Lev' },
  40: { code: 'AWG', name: 'Aruban Florin' },
  41: { code: 'TRY', name: 'Turkish Lira' },
  42: { code: 'RON', name: 'Romanian New Leu' },
  43: { code: 'HRK', name: 'Croatian Kuna' },
  44: { code: 'SAR', name: 'Saudi Riyal' },
  45: { code: 'JPY', name: 'Japanese Yen' },
  46: { code: 'MVR', name: 'Maldivian Rufiyaa' },
  47: { code: 'CRC', name: 'Costa Rican Colón' },
  48: { code: 'PKR', name: 'Pakistani Rupee' },
  49: { code: 'PLN', name: 'Polish Zloty' },
  50: { code: 'LKR', name: 'Sri Lankan Rupee' },
  51: { code: 'HUF', name: 'Hungarian Forint' },
  52: { code: 'UZS', name: 'Uzbekistani Som' },
  53: { code: 'CVE', name: 'Cape Verdean Escudo' },
  54: { code: 'DZD', name: 'Algerian Dinar' },
  55: { code: 'ISK', name: 'Icelandic Króna' },
  56: { code: 'KZT', name: 'Kazakhstani Tenge' },
  57: { code: 'QAR', name: 'Qatari Riyal' },
  58: { code: 'OMR', name: 'Omani Rial' },
  59: { code: 'BWP', name: 'Botswanan Pula' },
  60: { code: 'KWD', name: 'Kuwaiti Dinar' },
  61: { code: 'TND', name: 'Tunisian Dinar' },
  62: { code: 'MKD', name: 'Macedonian Denar' },
  63: { code: 'PYG', name: 'Paraguayan Guarani' },
  64: { code: 'MAD', name: 'Moroccan Dirham' },
  65: { code: 'LYD', name: 'Libyan Dinar' },
  66: { code: 'BHD', name: 'Bahraini Dinar' },
  67: { code: 'MDL', name: 'Moldovan Leu' },
  68: { code: 'GIP', name: 'Gibraltar Pound' },
  69: { code: 'GMD', name: 'Gambian Dalasi' },
  70: { code: 'ZMW', name: 'Zambian Kwacha' },
  71: { code: 'GEL', name: 'Georgian Lari' },
  72: { code: 'UGX', name: 'Ugandan Shilling' },
  73: { code: 'CDF', name: 'Congolese Franc' },
  74: { code: 'AOA', name: 'Angolan Kwanza' },
  75: { code: 'UYU', name: 'Uruguayan Peso' },
  76: { code: 'LBP', name: 'Lebanese Pound' },
  77: { code: 'XAF', name: 'Central African CFA Franc' },
  78: { code: 'FJD', name: 'Fijian Dollar' },
  79: { code: 'JMD', name: 'Jamaican Dollar' },
  80: { code: 'MUR', name: 'Mauritian Rupee' },
  81: { code: 'JMD', name: 'Jamaican Dollar' },
  82: { code: 'SZL', name: 'Swazi Lilangeni' },
  83: { code: 'LSL', name: 'Lesotho Loti' },
  84: { code: 'NAD', name: 'Namibian Dollar' },
  85: { code: 'KGS', name: 'Kyrgystani Som' },
  86: { code: 'MZN', name: 'Mozambican Metical' },
  87: { code: 'ERN', name: 'Eritrean Nakfa' },
  88: { code: 'SOS', name: 'Somali Shilling' },
  89: { code: 'KYD', name: 'Cayman Islands Dollar' },
  90: { code: 'SCR', name: 'Seychellois Rupee' },
  91: { code: 'BZD', name: 'Belize Dollar' },
  92: { code: 'BMD', name: 'Bermudian Dollar' },
  93: { code: 'GTQ', name: 'Guatemalan Quetzal' },
  94: { code: 'HNL', name: 'Honduran Lempira' },
  95: { code: 'NIO', name: 'Nicaraguan Córdoba' },
  96: { code: 'CUP', name: 'Cuban Peso' },
  97: { code: 'BSD', name: 'Bahamian Dollar' },
  98: { code: 'DOP', name: 'Dominican Peso' },
  99: { code: 'HTG', name: 'Haitian Gourde' },
  100: { code: 'SVC', name: 'Salvadoran Colón' },
  101: { code: 'PAB', name: 'Panamanian Balboa' },
  102: { code: 'CUC', name: 'Cuban Convertible Peso' },
  103: { code: 'VES', name: 'Venezuelan Bolívar' },
  104: { code: 'PEN', name: 'Peruvian Sol' },
  105: { code: 'CLP', name: 'Chilean Peso' },
  106: { code: 'BOB', name: 'Bolivian Boliviano' },
  107: { code: 'GYD', name: 'Guyanese Dollar' },
  108: { code: 'SRD', name: 'Surinamese Dollar' },
  109: { code: 'AFN', name: 'Afghan Afghani' },
  110: { code: 'IRR', name: 'Iranian Rial' },
  111: { code: 'SYP', name: 'Syrian Pound' },
  112: { code: 'LAK', name: 'Lao Kip' },
  113: { code: 'MMK', name: 'Myanmar Kyat' },
  114: { code: 'KHR', name: 'Cambodian Riel' },
  115: { code: 'BND', name: 'Brunei Dollar' },
  116: { code: 'MNT', name: 'Mongolian Tugrik' },
  117: { code: 'KPW', name: 'North Korean Won' },
  118: { code: 'KRW', name: 'South Korean Won' },
  119: { code: 'TWD', name: 'New Taiwan Dollar' },
  120: { code: 'MOP', name: 'Macanese Pataca' },
  121: { code: 'TJS', name: 'Tajikistani Somoni' },
  122: { code: 'TMT', name: 'Turkmenistani Manat' },
  123: { code: 'AZN', name: 'Azerbaijani Manat' },
  124: { code: 'RUB', name: 'Russian Ruble' },
  125: { code: 'BYN', name: 'Belarusian Ruble' },
  126: { code: 'UAH', name: 'Ukrainian Hryvnia' },
  127: { code: 'AMD', name: 'Armenian Dram' },
  128: { code: 'AZN', name: 'Azerbaijani Manat' },
  129: { code: 'KZT', name: 'Kazakhstani Tenge' },
  130: { code: 'GEL', name: 'Georgian Lari' },
  131: { code: 'MDL', name: 'Moldovan Leu' },
  132: { code: 'ALL', name: 'Albanian Lek' },
  133: { code: 'RSD', name: 'Serbian Dinar' },
  134: { code: 'BAM', name: 'Bosnia-Herzegovina Convertible Mark' },
  135: { code: 'CZK', name: 'Czech Koruna' },
  136: { code: 'EEK', name: 'Estonian Kroon' },
  137: { code: 'LVL', name: 'Latvian Lats' },
  138: { code: 'LTL', name: 'Lithuanian Litas' },
  139: { code: 'MKD', name: 'Macedonian Denar' },
  140: { code: 'SKK', name: 'Slovak Koruna' },
  141: { code: 'XPF', name: 'CFP Franc' },
  142: { code: 'XDR', name: 'IMF Special Drawing Rights' },
};
