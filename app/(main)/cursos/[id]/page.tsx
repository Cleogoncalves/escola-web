'use client'
import { cursoService } from '@/services/curso-service'
import { disciplinaService } from '@/services/disciplina-service'
import { CursoComDisciplinas, Disciplina } from '@/types/escola'
import { useRouter } from 'next/navigation'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Column } from 'primereact/column'
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog'
import { DataTable } from 'primereact/datatable'
import { Dropdown } from 'primereact/dropdown'
import { Toast } from 'primereact/toast'
import { useCallback, useEffect, useRef, useState } from 'react'

export default function DetalhesCurso({ params }: { params: { id: string } }) {
    const id = Number(params.id)
    const [curso, setCurso] = useState<CursoComDisciplinas | null>(null)
    const [todasDisciplinas, setTodasDisciplinas] = useState<Disciplina[]>([])
    const [disciplinaSelecionada, setDisciplinaSelecionada] = useState<number | null>(null)
    const [carregando, setCarregando] = useState(false)
    const [adicionando, setAdicionando] = useState(false)
    const notificacao = useRef<Toast>(null)
    const router = useRouter()

    const buscarCurso = useCallback(async () => {
        setCarregando(true)
        try {
            const cursoApi = await cursoService.buscarPorId(id)
            setCurso(cursoApi)

            // Busca todas as disciplinas para mostrar as opções que podem ser adicionadas ao curso
            const disciplinasApi = await disciplinaService.listar()
            setTodasDisciplinas(disciplinasApi)
        } catch {
            notificacao.current?.show({
                summary: 'Erro ao carregar os dados!',
                severity: 'warn',
                detail: 'Não foi possível carregar os dados do curso.'
            })
        } finally {
            setCarregando(false)
        }
    }, [id])

    useEffect(() => {
        buscarCurso()
    }, [buscarCurso])

    // Só mostra no campo de seleção as disciplinas que ainda não estão no curso
    const disciplinasDisponiveis = todasDisciplinas.filter((disciplina) => {
        const jaAdicionada = curso?.disciplinas.some((disciplinaDoCurso) => disciplinaDoCurso.id === disciplina.id)
        return !jaAdicionada
    })

    async function adicionarDisciplina() {
        if (!disciplinaSelecionada) {
            notificacao.current?.show({
                summary: 'Selecione uma disciplina.',
                severity: 'warn',
                detail: 'Escolha a disciplina que será adicionada ao curso.'
            })
            return
        }

        setAdicionando(true)
        try {
            await cursoService.adicionarDisciplina(id, disciplinaSelecionada)
            notificacao.current?.show({
                summary: 'Disciplina adicionada com sucesso!',
                severity: 'success',
                detail: 'A disciplina agora faz parte do curso.'
            })
            setDisciplinaSelecionada(null)

            // Busca o curso de novo para atualizar a lista de disciplinas
            await buscarCurso()
        } catch (erro) {
            notificacao.current?.show({
                summary: 'Erro ao adicionar a disciplina.',
                severity: 'error',
                detail: String(erro)
            })
        } finally {
            setAdicionando(false)
        }
    }

    const confirmarRemocao = async (disciplinaId: number) => {
        try {
            await cursoService.removerDisciplina(id, disciplinaId)
            notificacao.current?.show({
                summary: 'Disciplina removida com sucesso!',
                severity: 'success',
                detail: 'A disciplina foi retirada do curso.'
            })

            await buscarCurso()
        } catch (erro) {
            notificacao.current?.show({
                summary: 'Erro ao remover a disciplina.',
                severity: 'error',
                detail: String(erro)
            })
        }
    }

    function removerDisciplina(disciplina: any) {
        confirmDialog({
            header: 'Tem certeza que deseja remover essa disciplina do curso?',
            message: `A disciplina ${disciplina.nome} deixará de fazer parte do curso ${curso?.nome}.`,
            icon: 'pi pi-exclamation-triangle',
            rejectLabel: 'Cancelar',
            acceptLabel: 'Remover',
            rejectIcon: 'pi pi-times',
            acceptIcon: 'pi pi-check-circle',
            rejectClassName: 'p-button-danger p-button-text',
            accept: () => confirmarRemocao(disciplina.id)
        })
    }

    return (
        <div>
            <ConfirmDialog />
            <Toast ref={notificacao} />
            <section className="flex justify-content-between align-items-center">
                <h3 className="m-0">Curso {curso?.nome}</h3>
                <div className="flex gap-2">
                    <Button icon="pi pi-arrow-left" label="Voltar" severity="secondary" outlined onClick={() => router.push('/cursos')} />
                    <Button icon="pi pi-pencil" label="Editar" outlined onClick={() => router.push(`/cursos/${id}/editar`)} />
                </div>
            </section>

            <div className="grid my-3">
                <div className="col-12 md:col-6">
                    <Card title="Código" className="h-full">
                        <p className="m-0 font-semibold">{curso?.codigo ?? '-'}</p>
                        <p className="m-0 text-color-secondary">identificação do curso</p>
                    </Card>
                </div>
                <div className="col-12 md:col-6">
                    <Card title="Disciplinas" className="h-full">
                        <p className="m-0 font-semibold">{curso ? curso.disciplinas.length : '-'}</p>
                        <p className="m-0 text-color-secondary">no curso</p>
                    </Card>
                </div>
            </div>

            <h4>Disciplinas do curso</h4>
            <div className="flex gap-2 mb-3">
                <Dropdown
                    value={disciplinaSelecionada}
                    onChange={(evento) => setDisciplinaSelecionada(evento.value)}
                    options={disciplinasDisponiveis}
                    optionLabel="nome"
                    optionValue="id"
                    placeholder="Selecione uma disciplina para adicionar"
                    emptyMessage="Todas as disciplinas já estão no curso"
                    filter
                    className="flex-1"
                />
                <Button icon="pi pi-plus" label="Adicionar" severity="success" loading={adicionando} onClick={adicionarDisciplina} />
            </div>
            <DataTable emptyMessage="Nenhuma disciplina neste curso" value={curso?.disciplinas} loading={carregando} size="small">
                <Column header="Código" field="codigo"></Column>
                <Column header="Nome" field="nome"></Column>
                <Column
                    header="Opções"
                    className="max-w-10rem"
                    body={(disciplina) => {
                        return (
                            <Button
                                icon="pi pi-minus-circle"
                                rounded
                                label="Remover"
                                size="small"
                                text
                                severity="danger"
                                title="Remover disciplina do curso"
                                onClick={() => removerDisciplina(disciplina)}
                            />
                        )
                    }}
                ></Column>
            </DataTable>
        </div>
    )
}
