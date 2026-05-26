export class RateLimitService {
  private lastApiCall: number = 0;
  private lastDownload: number = 0;

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async waitForApiLimit(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastApiCall;
    if (elapsed < 3000) {
      await this.sleep(3000 - elapsed);
    }
    this.lastApiCall = Date.now();
  }

  async waitForDownloadLimit(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastDownload;
    if (elapsed < 5000) {
      await this.sleep(5000 - elapsed);
    }
    this.lastDownload = Date.now();
  }

  async waitBetweenPhases(): Promise<void> {
    await this.sleep(30000); // 30 segundos entre fases
  }
}
