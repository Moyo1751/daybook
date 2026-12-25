import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  function controllerWith(query: jest.Mock): HealthController {
    return new HealthController({ query } as unknown as DataSource);
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('reports ok when the database answers', async () => {
    const controller = controllerWith(jest.fn().mockResolvedValue([]));

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'up',
    });
  });

  it('logs the failure and throws 503 when the database query fails', async () => {
    // Keep the expected error out of the test output, but check it was logged.
    const logError = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const controller = controllerWith(
      jest.fn().mockRejectedValue(new Error('connection refused')),
    );

    await expect(controller.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(logError).toHaveBeenCalledTimes(1);
  });
});
