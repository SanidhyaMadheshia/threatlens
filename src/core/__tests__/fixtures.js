export const raw = (overrides) => ({
  cveID: 'CVE-2024-0001',
  vendorProject: 'Microsoft',
  product: 'Windows',
  vulnerabilityName: 'Windows Privilege Escalation',
  dateAdded: '2024-01-10',
  shortDescription: 'A privilege escalation bug.',
  requiredAction: 'Apply updates.',
  dueDate: '2024-01-31',
  knownRansomwareCampaignUse: 'Unknown',
  notes: 'https://example.com/a ; https://nvd.nist.gov/vuln/detail/CVE-2024-0001',
  cwes: ['CWE-269'],
  ...overrides,
});

export const catalog = {
  title: 'Test KEV',
  catalogVersion: '2024.03.01',
  dateReleased: '2024-03-01T00:00:00Z',
  vulnerabilities: [
    raw({}),
    raw({
      cveID: 'CVE-2024-0002',
      vendorProject: 'Cisco',
      product: 'IOS XE',
      vulnerabilityName: 'Cisco IOS XE Web UI RCE',
      dateAdded: '2024-02-15',
      dueDate: '2024-03-07',
      knownRansomwareCampaignUse: 'Known',
      cwes: ['CWE-78', 'CWE-20'],
      shortDescription: 'Remote code execution in the web UI.',
    }),
    raw({
      cveID: 'CVE-2023-9999',
      vendorProject: 'Microsoft',
      product: 'Exchange Server',
      vulnerabilityName: 'Exchange SSRF',
      dateAdded: '2023-11-20',
      dueDate: '2023-12-11',
      knownRansomwareCampaignUse: 'Known',
      cwes: ['CWE-918'],
    }),
    raw({
      cveID: 'CVE-2024-0010',
      vendorProject: 'Ivanti',
      product: 'Connect Secure',
      vulnerabilityName: 'Ivanti Auth Bypass',
      dateAdded: '2024-02-28',
      dueDate: '2024-03-10',
      cwes: ['CWE-20'],
    }),
    raw({ cveID: '', vendorProject: 'Ghost' }), // invalid: no id -> dropped
  ],
};
