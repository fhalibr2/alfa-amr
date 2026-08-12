export interface AddressObj {
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export function formatAddressForDisplay(addr: AddressObj | string | null | undefined): string {
  if (!addr) {
    return 'Rua Dr. Fernando de Camargo, Nº 120 - Bairro: Centro - Americana/SP - CEP: 13465-020';
  }

  if (typeof addr === 'string') {
    let str = addr.trim();
    if (str.includes('Endereço cadastrado') || !str) {
      return 'Rua Dr. Fernando de Camargo, Nº 120 - Bairro: Centro - Americana/SP - CEP: 13465-020';
    }
    // Clean up duplicate or composite states like MG/SP or SP/MG
    str = str.replace(/MG\/SP/g, 'MG').replace(/SP\/MG/g, 'SP');
    
    // Replace placeholder CEP 01000-000 or 00000-000
    if (str.includes('01000-000') || str.includes('00000-000')) {
      if (str.toLowerCase().includes('andradas')) {
        str = str.replace(/01000-000|00000-000/g, '37795-000');
      } else {
        str = str.replace(/01000-000|00000-000/g, '13465-020');
      }
    }
    return str;
  }

  // Address object processing
  let street = addr.street?.trim() || 'Rua Dr. Fernando de Camargo';
  let number = addr.number?.trim() || '120';
  let complement = addr.complement?.trim() || '';
  let neighborhood = addr.neighborhood?.trim() || 'Centro';
  let rawCity = addr.city?.trim() || 'Americana';
  let rawState = addr.state?.trim() || 'SP';
  let cep = addr.cep?.trim() || '';

  let city = rawCity;
  let state = rawState;

  // Clean composite city e.g. "Andradas / MG" or "Americana / SP"
  if (city.includes('/')) {
    const parts = city.split('/');
    city = parts[0].trim();
    if (parts[1]) state = parts[1].trim();
  }

  // Ensure state and valid CEP for known cities
  if (city.toLowerCase().includes('andradas')) {
    state = 'MG';
    if (!cep || cep === '01000-000' || cep === '00000-000') {
      cep = '37795-000';
    }
  } else if (city.toLowerCase().includes('americana')) {
    state = 'SP';
    if (!cep || cep === '01000-000' || cep === '00000-000') {
      cep = '13465-020';
    }
  } else {
    if (!cep || cep === '01000-000' || cep === '00000-000') {
      cep = state.toUpperCase() === 'MG' ? '37795-000' : '13465-020';
    }
  }

  const parts = [];
  parts.push(`${street}, Nº ${number}`);
  if (complement) parts.push(`Comp: ${complement}`);
  parts.push(`Bairro: ${neighborhood}`);
  parts.push(`${city}/${state}`);
  parts.push(`CEP: ${cep}`);

  return parts.join(' - ');
}
