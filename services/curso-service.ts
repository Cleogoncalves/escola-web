import { api } from '@/lib/axios';
import type { AlunoCurso, Curso, CursoComDisciplinas, CursoDisciplina, CursoPayload, MensagemResposta } from '@/types/escola';

export const cursoService = {
    async listar() {
        const { data } = await api.get<CursoComDisciplinas[]>('/cursos');
        return data;
    },

    async buscarPorId(id: number) {
        const { data } = await api.get<CursoComDisciplinas>(`/cursos/${id}`);
        return data;
    },

    async criar(curso: CursoPayload) {
        const { data } = await api.post<Curso>('/cursos', curso);
        return data;
    },

    async editar(id: number, curso: CursoPayload) {
        const { data } = await api.put<MensagemResposta>(`/cursos/${id}`, curso);
        return data;
    },

    async deletar(id: number) {
        const { data } = await api.delete<MensagemResposta>(`/cursos/${id}`);
        return data;
    },

    async adicionarDisciplina(id: number, disciplinaId: number) {
        const { data } = await api.post<CursoDisciplina>(`/cursos/${id}/disciplinas`, { disciplina_id: disciplinaId });
        return data;
    },

    async removerDisciplina(id: number, disciplinaId: number) {
        const { data } = await api.delete<MensagemResposta>(`/cursos/${id}/disciplinas/${disciplinaId}`);
        return data;
    },

    async adicionarAluno(id: number, alunoId: number) {
        const { data } = await api.post<AlunoCurso>(`/cursos/${id}/alunos`, { aluno_id: alunoId });
        return data;
    },

    async removerAluno(id: number, alunoId: number) {
        const { data } = await api.delete<MensagemResposta>(`/cursos/${id}/alunos/${alunoId}`);
        return data;
    }
};
