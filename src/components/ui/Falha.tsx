import { Component, type ReactNode } from 'react'
import { RefreshCw, WifiOff } from 'lucide-react'
import { Button } from './Button'
import { Vazio } from './Misc'

/** Se uma tela falhar ao carregar (sem internet, ou versão nova publicada), mostra um aviso em vez de tela em branco. */
export class Falha extends Component<{ children: ReactNode }, { erro: boolean }> {
  state = { erro: false }
  static getDerivedStateFromError() { return { erro: true } }
  render() {
    if (!this.state.erro) return this.props.children
    return <Vazio icone={<WifiOff size={22} />} titulo="Não deu para abrir esta tela" texto={navigator.onLine ? 'Pode ter saído uma versão nova do Rumo. Recarregue para atualizar.' : 'Sem internet e esta tela ainda não foi guardada no aparelho.'}
      acao={<Button icone={<RefreshCw size={15} />} onClick={() => location.reload()}>Recarregar</Button>} />
  }
}
