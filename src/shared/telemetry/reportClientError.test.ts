import axios from 'axios';
import { reportClientError, resetClientErrorReporterForTest } from './reportClientError';

jest.mock('axios', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

const mockedPost = axios.post as jest.Mock;

describe('reportClientError (widget)', () => {
  beforeEach(() => {
    mockedPost.mockReset();
    mockedPost.mockResolvedValue({ data: { success: true } });
    resetClientErrorReporterForTest();
  });

  it('mengirim payload laporan dengan source widget', () => {
    reportClientError({
      action: 'sign',
      message: 'Tanda tangan dibatalkan.',
      code: 'SIGN_FAILED',
      tokenId: 32,
      wallet: '0x301676ed75baf468a4066c51ae463f95080017f4',
      version: '1.4.97',
    });

    expect(mockedPost).toHaveBeenCalledTimes(1);
    const [url, payload, config] = mockedPost.mock.calls[0];
    expect(url).toContain('/api/v1/ops/client-errors');
    expect(payload).toMatchObject({
      source: 'widget',
      action: 'sign',
      message: 'Tanda tangan dibatalkan.',
      code: 'SIGN_FAILED',
      tokenId: 32,
      wallet: '0x301676ed75baf468a4066c51ae463f95080017f4',
      version: '1.4.97',
    });
    expect(config.timeout).toBe(5000);
  });

  it('meredam laporan identik dalam 60 detik', () => {
    reportClientError({ action: 'mint', message: 'boom' });
    reportClientError({ action: 'mint', message: 'boom' });
    expect(mockedPost).toHaveBeenCalledTimes(1);

    reportClientError({ action: 'mint', message: 'boom lain' });
    expect(mockedPost).toHaveBeenCalledTimes(2);
  });

  it('tidak melempar saat request gagal', () => {
    mockedPost.mockRejectedValue(new Error('network down'));
    expect(() => reportClientError({ action: 'mint', message: 'gagal' })).not.toThrow();
  });

  it('mengabaikan pesan kosong', () => {
    reportClientError({ action: 'mint', message: '   ' });
    expect(mockedPost).not.toHaveBeenCalled();
  });
});
