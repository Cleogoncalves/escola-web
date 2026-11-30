'use client'
import { alunoService } from '@/services/aluno-service'
import { cursoService } from '@/services/curso-service'
import { AlunoComRelacoes, CursoComDisciplinas } from '@/types/escola'
import { useRouter } from 'next/navigation'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Column } from 'primereact/column'
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog'
import { DataTable } from 'primereact/datatable'
import { Dropdown } from 'primereact/dropdown'
import { Toast } from 'primereact/toast'
import { useCallback, useEffect, useRef, useState } from 'react'

export default function DetalhesAluno({ params }: { params: { id: string } }) {
    const id = Number(params.id)
    const [aluno, setAluno] = useState<AlunoComRelacoes | null>(null)
    const [todosCursos, setTodosCursos] = useState<CursoComDisciplinas[]>([])
    const [cursoSelecionado, setCursoSelecionado] = useState<number | null>(null)
    const [carregando, setCarregando] = useState(false)
    const [matriculando, setMatriculando] = useState(false)
    const notificacao = useRef<Toast>(null)
    const router = useRouter()

    const buscarAluno = useCallback(async () => {
        setCarregando(true)
        try {
            const alunoApi = await alunoService.buscarPorId(id)
            setAluno(alunoApi)

            // O aluno não traz os cursos dele, então buscamos todos os cursos (cada curso traz a lista de alunos)
            const cursosApi = await cursoService.listar()
            setTodosCursos(cursosApi)
        } catch {
            notificacao.current?.show({
                summary: 'Erro ao carregar os dados!',
                severity: 'warn',
                detail: 'Não foi possível carregar os dados do aluno.'
            })
        } finally {
            setCarregando(false)
        }
    }, [id])

    useEffect(() => {
        buscarAluno()
    }, [buscarAluno])

    // Cursos em que o aluno está matriculado
    const cursosDoAluno = todosCursos.filter((curso) => {
        return curso.alunos.some((alunoDoCurso) => alunoDoCurso.id === id)
    })

    // Só mostra no campo de seleção os cursos em que o aluno ainda não está matriculado
    const cursosDisponiveis = todosCursos.filter((curso) => {
        const jaMatriculado = curso.alunos.some((alunoDoCurso) => alunoDoCurso.id === id)
        return !jaMatriculado
    })

    async function matricularNoCurso() {
        if (!cursoSelecionado) {
            notificacao.current?.show({
                summary: 'Selecione um curso.',
                severity: 'warn',
                detail: 'Escolha o curso em que o aluno será matriculado.'
            })
            return
        }

        setMatriculando(true)
        try {
            await cursoService.adicionarAluno(cursoSelecionado, id)
            notificacao.current?.show({
                summary: 'Aluno matriculado com sucesso!',
                severity: 'success',
                detail: 'O aluno foi adicionado ao curso.'
            })
            setCursoSelecionado(null)

            // Busca os dados de novo para atualizar a lista de cursos
            await buscarAluno()
        } catch (erro) {
            notificacao.current?.show({
                summary: 'Erro ao matricular o aluno.',
                severity: 'error',
                detail: String(erro)
            })
        } finally {
            setMatriculando(false)
        }
    }

    const confirmarRemocao = async (cursoId: number) => {
        try {
            await cursoService.removerAluno(cursoId, id)
            notificacao.current?.show({
                summary: 'Matrícula removida com sucesso!',
                severity: 'success',
                detail: 'O aluno foi retirado do curso.'
            })

            await buscarAluno()
        } catch (erro) {
            notificacao.current?.show({
                summary: 'Erro ao remover a matrícula.',
                severity: 'error',
                detail: String(erro)
            })
        }
    }

    function removerDoCurso(curso: any) {
        confirmDialog({
            header: 'Tem certeza que deseja remover o aluno desse curso?',
            message: `O aluno ${aluno?.nome} deixará de fazer parte do curso ${curso.nome}.`,
            icon: 'pi pi-exclamation-triangle',
            rejectLabel: 'Cancelar',
            acceptLabel: 'Remover',
            rejectIcon: 'pi pi-times',
            acceptIcon: 'pi pi-check-circle',
            rejectClassName: 'p-button-danger p-button-text',
            accept: () => confirmarRemocao(curso.id)
        })
    }

    return (
        <div>
            <ConfirmDialog />
            <Toast ref={notificacao} />
            <section className="flex justify-content-between align-items-center">
                <h3 className="m-0">Aluno {aluno?.nome}</h3>
                <div className="flex gap-2">
                    <Button icon="pi pi-arrow-left" label="Voltar" severity="secondary" outlined onClick={() => router.push('/alunos')} />
                    <Button icon="pi pi-pencil" label="Editar" outlined onClick={() => router.push(`/alunos/${id}/editar`)} />
                </div>
            </section>

            <div className="grid my-3">
                <div className="col-12 md:col-4">
                    <Card title="Dados pessoais" className="h-full">
                        <p className="m-0 font-semibold">Matrícula: {aluno?.matricula ?? '-'}</p>
                        <p className="m-0 text-color-secondary">{aluno?.email ?? '-'}</p>
                        <p className="m-0 text-color-secondary">
                            Nascimento: {aluno ? new Date(aluno.nascimento).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '-'}
                        </p>
                    </Card>
                </div>
                <div className="col-12 md:col-4">
                    <Card title="Cursos" className="h-full">
                        <p className="m-0 font-semibold">{aluno ? cursosDoAluno.length : '-'}</p>
                        <p className="m-0 text-color-secondary">matriculado</p>
                    </Card>
                </div>
                <div className="col-12 md:col-4">
                    <Card title="Turmas" className="h-full">
                        <p className="m-0 font-semibold">{aluno ? aluno.turmas.length : '-'}</p>
                        <p className="m-0 text-color-secondary">matriculado</p>
                    </Card>
                </div>
            </div>

            <h4>Cursos do aluno</h4>
            <div className="flex gap-2 mb-3">
                <Dropdown
                    value={cursoSelecionado}
                    onChange={(evento) => setCursoSelecionado(evento.value)}
                    options={cursosDisponiveis}
                    optionLabel="nome"
                    optionValue="id"
                    placeholder="Selecione um curso para matricular"
                    emptyMessage="O aluno já está em todos os cursos"
                    filter
                    className="flex-1"
                />
                <Button icon="pi pi-user-plus" label="Matricular" severity="success" loading={matriculando} onClick={matricularNoCurso} />
            </div>
            <DataTable
                emptyMessage="O aluno não está matriculado em nenhum curso"
                value={cursosDoAluno}
                loading={carregando}
                size="small"
                rowHover
                rowClassName={() => 'cursor-pointer'}
                onRowClick={(evento) => router.push(`/cursos/${evento.data.id}`)}
            >
                <Column header="Código" field="codigo"></Column>
                <Column header="Nome" field="nome"></Column>
                <Column
                    header="Opções"
                    className="max-w-10rem"
                    body={(curso) => {
                        return (
                            <Button
                                icon="pi pi-user-minus"
                                rounded
                                label="Remover"
                                size="small"
                                text
                                severity="danger"
                                title="Remover aluno do curso"
                                onClick={(evento) => {
                                    // Impede que o clique no botão também abra os detalhes do curso
                                    evento.stopPropagation()
                                    removerDoCurso(curso)
                                }}
                            />
                        )
                    }}
                ></Column>
            </DataTable>

            <h4>Turmas do aluno</h4>
            <DataTable
                emptyMessage="O aluno não está matriculado em nenhuma turma"
                value={aluno?.turmas}
                loading={carregando}
                size="small"
                rowHover
                rowClassName={() => 'cursor-pointer'}
                onRowClick={(evento) => router.push(`/turmas/${evento.data.id}`)}
            >
                <Column header="Turma" field="nome"></Column>
                <Column header="Disciplina" body={(turma) => turma.disciplina.nome}></Column>
                <Column header="Professor" body={(turma) => turma.professor.nome}></Column>
                <Column header="E-mail do professor" body={(turma) => turma.professor.email}></Column>
            </DataTable>
        </div>
    )
}
