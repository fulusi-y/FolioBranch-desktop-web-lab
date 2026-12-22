import { toast } from 'sonner';
import { getExtensionDownloadUrl } from '../../config/releases';
import { useRuntimeMode } from '../../lib/runtimeEngine';
import type { WelcomePageProps } from './welcomeModel';

export function useWelcomePage({
  isNewUser,
  onComplete,
}: Pick<WelcomePageProps, 'isNewUser' | 'onComplete'>) {
  const { isSandbox, isLocalEngine } = useRuntimeMode();
  const extensionDownloadUrl = getExtensionDownloadUrl(isLocalEngine);

  const handleEnterWorkbench = () => {
    onComplete();
    if (isSandbox) {
      toast.info('已进入 Web 在线演示工作台（数据仅暂存于浏览器，正式使用请下载桌面应用）');
    } else if (isNewUser) {
      toast.success('欢迎配置已保存，已进入 FolioBranch 工作台');
    }
  };

  const enterLabel = isSandbox
    ? '进入 Web 在线演示工作台'
    : isNewUser
      ? '完成配置，进入本地工作台'
      : '返回本地工作台';

  return {
    isSandbox,
    isNewUser,
    extensionDownloadUrl,
    handleEnterWorkbench,
    enterLabel,
  };
}
